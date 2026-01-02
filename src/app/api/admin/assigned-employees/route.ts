import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/database';
import { User } from '@/models';
import { ApiResponse } from '@/types';

/**
 * GET /api/admin/assigned-employees
 * Get employees assigned to the current admin or manager
 * Fetches all employees where the user's userId is in their managerIds array
 * Supports both admin and manager roles (managers are determined by hierarchy)
 */
export async function GET(_request: NextRequest) {
    try {
        // Verify authentication
        const user = await requireAuth();

        // Allow both admin and employee roles (employees can be managers via hierarchy)
        if (user.role !== 'admin' && user.role !== 'employee') {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Access denied' },
                { status: 403 }
            );
        }

        // Connect to database
        await connectDB();

        // Get the user from database to get the ObjectId
        // Try to find by _id first, then by email as fallback
        let dbUser = null;
        try {
            // Try to find by MongoDB ObjectId if userId is a valid ObjectId
            dbUser = await User.findOne({ 
                _id: user.userId
            });
        } catch {
            // If userId is not a valid ObjectId, try finding by email
        }

        if (!dbUser) {
            dbUser = await User.findOne({ 
                email: user.email
            });
        }

        if (!dbUser) {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'User not found' },
                { status: 404 }
            );
        }

        // For non-admin users, verify they are actually a manager (have subordinates)
        if (user.role !== 'admin') {
            const subordinateCount = await User.countDocuments({
                managerIds: { $in: [dbUser._id] }
            });

            if (subordinateCount === 0) {
                return NextResponse.json<ApiResponse>(
                    { success: false, message: 'You are not a manager. No employees assigned to you.' },
                    { status: 403 }
                );
            }
        }

        // Find all employees where the user's ID is in their managerIds array
        const employees = await User.find({
            role: 'employee',
            managerIds: { $in: [dbUser._id] }
        })
            .select('firstName middleName lastName email mobileNumber isActive createdAt updatedAt')
            .sort({ createdAt: -1 }) // Sort by newest first
            .lean(); // Convert to plain JavaScript objects for better performance

        // Transform the data to include a formatted full name and user ID
        const employeeList = employees.map((emp: { _id: { toString(): string }; firstName: string; middleName?: string; lastName: string; email: string; mobileNumber: string; isActive: boolean; createdAt: Date; updatedAt: Date }) => ({
            userId: emp._id.toString(),
            firstName: emp.firstName,
            middleName: emp.middleName || '',
            lastName: emp.lastName,
            fullName: `${emp.firstName}${emp.middleName ? ' ' + emp.middleName : ''} ${emp.lastName}`,
            email: emp.email,
            mobileNumber: emp.mobileNumber,
            isActive: emp.isActive,
            createdAt: emp.createdAt,
            updatedAt: emp.updatedAt,
        }));

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: 'Assigned employees fetched successfully',
                data: {
                    employees: employeeList,
                    count: employeeList.length,
                },
            },
            { status: 200 }
        );
    } catch (error: unknown) {
        console.error('Assigned employees API error:', error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                message: 'Failed to fetch assigned employees'
            },
            { status: 500 }
        );
    }
}

