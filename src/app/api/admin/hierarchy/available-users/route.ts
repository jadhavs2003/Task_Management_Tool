import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/database';
import { User } from '@/models';
import { ApiResponse } from '@/types';

/**
 * GET /api/admin/hierarchy/available-users
 * Get all users available for hierarchy assignment
 * Returns employees and managers with their current hierarchy status
 */
export async function GET(request: NextRequest) {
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

        // Fetch all users except admins
        const users = await User.find({ role: { $in: ['employee', 'manager'] } })
            .select('firstName middleName lastName email role department managerId isActive createdAt')
            .populate('managerId', 'firstName lastName email')
            .sort({ createdAt: -1 })
            .lean();

        // Transform the data
        const userList = users.map((user: any) => ({
            userId: user._id.toString(),
            firstName: user.firstName,
            middleName: user.middleName || '',
            lastName: user.lastName,
            fullName: `${user.firstName}${user.middleName ? ' ' + user.middleName : ''} ${user.lastName}`,
            email: user.email,
            role: user.role,
            department: user.department || null,
            managerId: user.managerId?._id?.toString() || null,
            managerName: user.managerId
                ? `${user.managerId.firstName} ${user.managerId.lastName}`
                : null,
            isActive: user.isActive,
            createdAt: user.createdAt,
        }));

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: 'Users fetched successfully',
                data: {
                    users: userList,
                    count: userList.length,
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error('Hierarchy available users API error:', error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                message: 'Failed to fetch users'
            },
            { status: 500 }
        );
    }
}
