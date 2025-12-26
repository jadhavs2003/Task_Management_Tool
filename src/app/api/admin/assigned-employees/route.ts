import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/database';
import { User } from '@/models';
import { ApiResponse } from '@/types';

/**
 * GET /api/admin/assigned-employees
 * Get employees assigned to the current admin (admin only)
 * Fetches all employees where the admin's userId is in their managerIds array
 */
export async function GET(request: NextRequest) {
    try {
        // Verify authentication and admin role
        const user = await requireAuth();

        if (user.role !== 'admin') {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Admin access required' },
                { status: 403 }
            );
        }

        // Connect to database
        await connectDB();

        // Get the admin user from database to get the ObjectId
        // Try to find by _id first, then by email as fallback
        let adminUser = null;
        try {
            // Try to find by MongoDB ObjectId if userId is a valid ObjectId
            adminUser = await User.findOne({ 
                _id: user.userId,
                role: 'admin'
            });
        } catch (error) {
            // If userId is not a valid ObjectId, try finding by email
        }

        if (!adminUser) {
            adminUser = await User.findOne({ 
                email: user.email,
                role: 'admin'
            });
        }

        if (!adminUser) {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Admin user not found' },
                { status: 404 }
            );
        }

        // Find all employees where the admin's ID is in their managerIds array
        const employees = await User.find({
            role: 'employee',
            managerIds: { $in: [adminUser._id] }
        })
            .select('firstName middleName lastName email mobileNumber isActive createdAt updatedAt')
            .sort({ createdAt: -1 }) // Sort by newest first
            .lean(); // Convert to plain JavaScript objects for better performance

        // Transform the data to include a formatted full name and user ID
        const employeeList = employees.map((emp: any) => ({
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
    } catch (error: any) {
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

