import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { connectDB } from '@/lib/database';
import Task from '@/models/Task';
import User from '@/models/User';
import { Project } from '@/models';

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        // Verify authentication and admin role
        const user = await getCurrentUser();
        if (!user || user.role !== 'admin') {
            return NextResponse.json(
                { success: false, message: 'Unauthorized. Admin access required.' },
                { status: 403 }
            );
        }

        const body = await req.json();
        const {
            employeeId,
            title,
            description,
            category,
            priority,
            startDate,
            endDate,
            status,
            projectId,
        } = body;

        // Validate required fields
        if (!employeeId || !title || !description || !category || !startDate) {
            return NextResponse.json(
                { success: false, message: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Verify employee exists and has employee role
        const employee = await User.findById(employeeId);
        if (!employee) {
            return NextResponse.json(
                { success: false, message: 'Employee not found' },
                { status: 404 }
            );
        }

        if (employee.role !== 'employee') {
            return NextResponse.json(
                { success: false, message: 'Selected user is not an employee' },
                { status: 400 }
            );
        }

        // Validate project if provided
        if (projectId) {
            const project = await Project.findById(projectId);
            if (!project) {
                return NextResponse.json(
                    { success: false, message: 'Project not found' },
                    { status: 404 }
                );
            }
        }

        // Create task assigned to employee
        // Note: Since admin doesn't have a MongoDB ObjectId (uses 'admin-001'),
        // we use the employee's ID as createdBy to avoid ObjectId casting errors.
        // The assignedTo field indicates this is an admin-assigned task.
        const newTask = await Task.create({
            title,
            description,
            category,
            priority: priority || 'Medium',
            startDate: new Date(startDate),
            endDate: endDate ? new Date(endDate) : undefined,
            status: status || 'Pending',
            projectId: projectId || undefined,
            createdBy: employeeId, // Using employee ID to avoid ObjectId casting error
            assignedTo: employeeId, // Employee to whom task is assigned
        });

        return NextResponse.json(
            {
                success: true,
                message: 'Task assigned successfully',
                taskId: newTask._id,
                assignedTo: employee.firstName + ' ' + employee.lastName,
                note: 'Task assigned by admin'
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error('Assign Task Error:', error);
        return NextResponse.json(
            { success: false, message: error.message || 'Internal Server Error' },
            { status: 500 }
        );
    }
}
