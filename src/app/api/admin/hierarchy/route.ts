import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/database';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';

// GET - Fetch hierarchy structure
export async function GET(request: NextRequest) {
    try {
        // Verify authentication and admin role
        const user = await requireAuth();

        if (user.role !== 'admin') {
            return NextResponse.json(
                { success: false, message: 'Admin access required' },
                { status: 403 }
            );
        }

        // Connect to database
        await connectDB();

        // Fetch all users with their manager information
        const users = await User.find()
            .select('firstName middleName lastName email role managerId department position isActive')
            .populate('managerId', 'firstName middleName lastName email')
            .sort({ createdAt: -1 })
            .lean();

        // Build hierarchy tree structure
        const userMap = new Map();
        const hierarchy: any[] = [];

        // First pass: create a map of all users
        users.forEach((u: any) => {
            userMap.set(u._id.toString(), {
                ...u,
                _id: u._id.toString(),
                managerId: u.managerId?._id?.toString() || null,
                managerInfo: u.managerId ? {
                    firstName: u.managerId.firstName,
                    middleName: u.managerId.middleName,
                    lastName: u.managerId.lastName,
                    email: u.managerId.email,
                } : null,
                subordinates: []
            });
        });

        // Second pass: build the tree
        userMap.forEach((user: any) => {
            if (user.managerId && userMap.has(user.managerId)) {
                // Add to manager's subordinates
                userMap.get(user.managerId).subordinates.push(user);
            } else {
                // Top-level user (no manager or manager not found)
                hierarchy.push(user);
            }
        });

        // Get statistics
        const stats = {
            totalUsers: users.length,
            admins: users.filter((u: any) => u.role === 'admin').length,
            managers: users.filter((u: any) => {
                const userId = u._id.toString();
                return userMap.get(userId)?.subordinates.length > 0;
            }).length,
            employees: users.filter((u: any) => u.role === 'employee').length,
            unassigned: users.filter((u: any) => !u.managerId && u.role !== 'admin').length,
        };

        return NextResponse.json({
            success: true,
            message: 'Hierarchy fetched successfully',
            data: {
                hierarchy,
                allUsers: Array.from(userMap.values()),
                stats
            }
        });
    } catch (error: any) {
        console.error('Error fetching hierarchy:', error);
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to fetch hierarchy',
                error: error.message
            },
            { status: 500 }
        );
    }
}

// PUT - Update user hierarchy (assign manager, department, position)
export async function PUT(request: NextRequest) {
    try {
        // Verify authentication and admin role
        const user = await requireAuth();

        if (user.role !== 'admin') {
            return NextResponse.json(
                { success: false, message: 'Admin access required' },
                { status: 403 }
            );
        }

        // Parse request body
        const body = await request.json();
        const { userId, managerId, department, position } = body;

        // Validate required fields
        if (!userId) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'User ID is required'
                },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Find the user
        const targetUser = await User.findById(userId);
        if (!targetUser) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'User not found'
                },
                { status: 404 }
            );
        }

        // Prevent circular hierarchy
        if (managerId) {
            // Check if managerId is valid
            const manager = await User.findById(managerId);
            if (!manager) {
                return NextResponse.json(
                    {
                        success: false,
                        message: 'Manager not found'
                    },
                    { status: 404 }
                );
            }

            // Check if user is trying to assign themselves as their own manager
            if (userId === managerId) {
                return NextResponse.json(
                    {
                        success: false,
                        message: 'User cannot be their own manager'
                    },
                    { status: 400 }
                );
            }

            // Check for circular reference (if manager has this user as their manager up the chain)
            let currentManager: any = manager;
            while (currentManager && currentManager.managerId) {
                if (currentManager.managerId.toString() === userId) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: 'Circular hierarchy detected. This assignment would create a loop.'
                        },
                        { status: 400 }
                    );
                }
                const nextManager = await User.findById(currentManager.managerId);
                if (!nextManager) break;
                currentManager = nextManager;
            }
        }

        // Update user hierarchy
        if (managerId !== undefined) {
            targetUser.managerId = managerId || null;
        }
        if (department !== undefined) {
            targetUser.department = department;
        }
        if (position !== undefined) {
            targetUser.position = position;
        }

        // Save updated user
        await targetUser.save();

        // Fetch updated user with manager info
        const updatedUser = await User.findById(userId)
            .select('firstName middleName lastName email role managerId department position isActive')
            .populate('managerId', 'firstName middleName lastName email')
            .lean();

        return NextResponse.json({
            success: true,
            message: 'Hierarchy updated successfully',
            data: {
                user: updatedUser
            }
        });
    } catch (error: any) {
        console.error('Error updating hierarchy:', error);
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to update hierarchy',
                error: error.message
            },
            { status: 500 }
        );
    }
}

// POST - Bulk assign manager to multiple users
export async function POST(request: NextRequest) {
    try {
        // Verify authentication and admin role
        const user = await requireAuth();

        if (user.role !== 'admin') {
            return NextResponse.json(
                { success: false, message: 'Admin access required' },
                { status: 403 }
            );
        }

        // Parse request body
        const body = await request.json();
        const { userIds, managerId, department } = body;

        // Validate required fields
        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'User IDs array is required'
                },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Verify manager exists if provided
        if (managerId) {
            const manager = await User.findById(managerId);
            if (!manager) {
                return NextResponse.json(
                    {
                        success: false,
                        message: 'Manager not found'
                    },
                    { status: 404 }
                );
            }
        }

        // Update all users
        const updateData: any = {};
        if (managerId !== undefined) {
            updateData.managerId = managerId || null;
        }
        if (department !== undefined) {
            updateData.department = department;
        }

        const result = await User.updateMany(
            { _id: { $in: userIds } },
            { $set: updateData }
        );

        return NextResponse.json({
            success: true,
            message: `Successfully updated ${result.modifiedCount} user(s)`,
            data: {
                modifiedCount: result.modifiedCount
            }
        });
    } catch (error: any) {
        console.error('Error bulk updating hierarchy:', error);
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to bulk update hierarchy',
                error: error.message
            },
            { status: 500 }
        );
    }
}
