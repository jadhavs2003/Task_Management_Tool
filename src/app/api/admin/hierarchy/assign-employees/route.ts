import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/database';
import { User } from '@/models';
import { ApiResponse } from '@/types';
import mongoose from 'mongoose';

/**
 * POST /api/admin/hierarchy/assign-employees
 * Assign multiple employees to a manager
 */
export async function POST(request: NextRequest) {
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
        const { managerId, employeeIds, department } = body;

        // Validation
        if (!managerId) {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Manager ID is required' },
                { status: 400 }
            );
        }

        if (!employeeIds || !Array.isArray(employeeIds) || employeeIds.length === 0) {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'At least one employee must be selected' },
                { status: 400 }
            );
        }

        if (!department) {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Department is required' },
                { status: 400 }
            );
        }

        // Find and validate the manager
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

        // Ensure manager has the same department
        const normalizedDepartment = department.trim();
        const normalizedManagerDept = manager.department ? manager.department.trim() : '';

        if (!normalizedManagerDept || normalizedDepartment.toLowerCase() !== normalizedManagerDept.toLowerCase()) {
            return NextResponse.json<ApiResponse>(
                {
                    success: false,
                    message: `Manager must be in the same department. Manager is in "${manager.department || 'No Department'}", but selected department is "${department}"`
                },
                { status: 400 }
            );
        }

        // Validate all employees
        const employees = await User.find({
            _id: { $in: employeeIds.map(id => new mongoose.Types.ObjectId(id)) }
        });

        if (employees.length !== employeeIds.length) {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'One or more employees not found' },
                { status: 404 }
            );
        }

        // Validate all employees are in employee role
        const nonEmployees = employees.filter(emp => emp.role !== 'employee');
        if (nonEmployees.length > 0) {
            return NextResponse.json<ApiResponse>(
                {
                    success: false,
                    message: `Cannot assign non-employee users: ${nonEmployees.map(e => e.email).join(', ')}`
                },
                { status: 400 }
            );
        }

        // Update all employees with the manager and department
        const updateResult = await User.updateMany(
            { _id: { $in: employeeIds.map(id => new mongoose.Types.ObjectId(id)) } },
            {
                $set: {
                    managerId: new mongoose.Types.ObjectId(managerId),
                    department: normalizedDepartment
                }
            }
        );

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: `Successfully assigned ${updateResult.modifiedCount} employee(s) to manager`,
                data: {
                    assignedCount: updateResult.modifiedCount,
                    managerId: managerId,
                    managerName: `${manager.firstName} ${manager.lastName}`,
                    department: normalizedDepartment
                }
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error('Assign employees API error:', error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                message: error.message || 'Failed to assign employees'
            },
            { status: 500 }
        );
    }
}
