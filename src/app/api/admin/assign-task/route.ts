import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { getCurrentUser } from '@/lib/auth/session';
import { connectDB } from '@/lib/database';
import Task from '@/models/Task';
import User, { IUser } from '@/models/User';
import { Project } from '@/models';

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        // Verify authentication - allow both admin and employee (managers)
        const user = await getCurrentUser();
        if (!user || (user.role !== 'admin' && user.role !== 'employee')) {
            return NextResponse.json(
                { success: false, message: 'Unauthorized. Access denied.' },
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

        // Get the current user from database to verify assignment
        let dbUser: IUser | null = null;
        try {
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
            return NextResponse.json(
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
                return NextResponse.json(
                    { success: false, message: 'Unauthorized. You are not a manager.' },
                    { status: 403 }
                );
            }
        }

        // Verify that the employee is directly assigned to the current user (admin or manager)
        const dbUserId = dbUser ? (typeof dbUser._id === 'string' ? dbUser._id : String(dbUser._id)) : null;
        const isAssignedToCurrentUser = employee.managerIds && dbUserId && 
            employee.managerIds.some((managerId: mongoose.Types.ObjectId) => 
                managerId.toString() === dbUserId
            );

        // For managers: only allow assigning to their direct subordinates
        // For admins: allow assigning to their direct subordinates
        if (!isAssignedToCurrentUser) {
            return NextResponse.json(
                { success: false, message: 'You can only assign tasks to employees directly assigned to you' },
                { status: 403 }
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
        // Use current user's ID as createdBy (admin or manager)
        const newTask = await Task.create({
            title,
            description,
            category,
            priority: priority || 'Medium',
            startDate: new Date(startDate),
            endDate: endDate ? new Date(endDate) : undefined,
            status: status || 'Pending',
            projectId: projectId || undefined,
            createdBy: dbUser._id, // User (admin or manager) who created the task
            assignedTo: employeeId, // Employee to whom task is assigned
        });

        return NextResponse.json(
            {
                success: true,
                message: 'Task assigned successfully',
                taskId: newTask._id,
                assignedTo: employee.firstName + ' ' + employee.lastName,
                note: user.role === 'admin' ? 'Task assigned by admin' : 'Task assigned by manager'
            },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error('Assign Task Error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
        return NextResponse.json(
            { success: false, message: errorMessage },
            { status: 500 }
        );
    }
}
