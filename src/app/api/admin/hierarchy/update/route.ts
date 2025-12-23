import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/database';
import { User } from '@/models';
import { ApiResponse } from '@/types';
import mongoose from 'mongoose';

/**
 * PUT /api/admin/hierarchy/update
 * Update user hierarchy (assign department, manager, or promote to manager)
 */
export async function PUT(request: NextRequest) {
    try {
        // Verify authentication and admin role
        const authUser = await requireAuth();

        if (authUser.role !== 'admin') {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Admin access required' },
                { status: 403 }
            );
        }

        // Connect to database
        await connectDB();

        // Parse request body
        const body = await request.json();
        const { userId, department, managerId, role } = body;

        // Validation
        if (!userId) {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'User ID is required' },
                { status: 400 }
            );
        }

        // Find the user
        const user = await User.findById(userId);
        if (!user) {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'User not found' },
                { status: 404 }
            );
        }

        // Prevent modifying admin users
        if (user.role === 'admin') {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Cannot modify admin users' },
                { status: 400 }
            );
        }

        // If assigning a manager, validate department match
        if (managerId) {
            const manager = await User.findById(managerId);
            if (!manager) {
                return NextResponse.json<ApiResponse>(
                    { success: false, message: 'Manager not found' },
                    { status: 404 }
                );
            }

            if (manager.role !== 'manager') {
                return NextResponse.json<ApiResponse>(
                    { success: false, message: 'Selected user is not a manager' },
                    { status: 400 }
                );
            }


            // Ensure department match
            // Normalize strings for comparison (trim whitespace, case-insensitive)
            const normalizedDepartment = department ? department.trim() : '';
            const normalizedManagerDept = manager.department ? manager.department.trim() : '';

            // Debug logging
            console.log('=== Department Validation Debug ===');
            console.log('Request department:', JSON.stringify(department));
            console.log('Manager department:', JSON.stringify(manager.department));
            console.log('Normalized request:', JSON.stringify(normalizedDepartment));
            console.log('Normalized manager:', JSON.stringify(normalizedManagerDept));
            console.log('Are equal (case-insensitive)?:', normalizedDepartment.toLowerCase() === normalizedManagerDept.toLowerCase());
            console.log('===================================');

            if (department && normalizedManagerDept && normalizedDepartment.toLowerCase() !== normalizedManagerDept.toLowerCase()) {
                return NextResponse.json<ApiResponse>(
                    {
                        success: false,
                        message: `Cannot assign employee to manager from different department. Manager is in "${manager.department}", but employee department is "${department}"`
                    },
                    { status: 400 }
                );
            }

            // If no department provided, use manager's department
            if (!department && manager.department) {
                user.department = manager.department;
            }
        }


        // Update fields
        if (department !== undefined) {
            user.department = department || null;
        }

        if (managerId !== undefined) {
            user.managerId = managerId ? new mongoose.Types.ObjectId(managerId) : null;
        }

        if (role !== undefined) {
            // Validate role change
            if (role === 'manager') {
                // When promoting to manager, ensure they have a department
                if (!user.department && !department) {
                    return NextResponse.json<ApiResponse>(
                        { success: false, message: 'Department is required when promoting to manager' },
                        { status: 400 }
                    );
                }
                // Managers should not have a manager themselves
                user.managerId = null;
            }
            user.role = role;
        }

        // Save the user
        await user.save();

        // Fetch updated user with manager details
        const updatedUser = await User.findById(userId)
            .select('firstName middleName lastName email role department managerId isActive')
            .populate('managerId', 'firstName lastName email')
            .lean();

        if (!updatedUser) {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Failed to fetch updated user' },
                { status: 500 }
            );
        }

        // Type assertion for populated managerId
        const populatedManager = updatedUser.managerId as any;

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: 'Hierarchy updated successfully',
                data: {
                    user: {
                        userId: updatedUser._id.toString(),
                        firstName: updatedUser.firstName,
                        middleName: updatedUser.middleName || '',
                        lastName: updatedUser.lastName,
                        fullName: `${updatedUser.firstName}${updatedUser.middleName ? ' ' + updatedUser.middleName : ''} ${updatedUser.lastName}`,
                        email: updatedUser.email,
                        role: updatedUser.role,
                        department: updatedUser.department || null,
                        managerId: populatedManager?._id?.toString() || null,
                        managerName: populatedManager
                            ? `${populatedManager.firstName} ${populatedManager.lastName}`
                            : null,
                        isActive: updatedUser.isActive,
                    }
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error('Hierarchy update API error:', error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                message: error.message || 'Failed to update hierarchy'
            },
            { status: 500 }
        );
    }
}
