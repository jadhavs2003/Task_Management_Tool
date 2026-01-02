import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/database';
import { User } from '@/models';
import { ApiResponse } from '@/types';

/**
 * GET /api/admin/employees
 * Get all employees (admin only)
 * Fetches all users with role='employee' from the database
 */
export async function GET(_request: NextRequest) {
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

        // Fetch all employees
        const employees = await User.find({
            role: 'employee'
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
                message: 'Employees fetched successfully',
                data: {
                    employees: employeeList,
                    count: employeeList.length,
                },
            },
            { status: 200 }
        );
    } catch (error: unknown) {
        console.error('Employees API error:', error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                message: 'Failed to fetch employees'
            },
            { status: 500 }
        );
    }
}
