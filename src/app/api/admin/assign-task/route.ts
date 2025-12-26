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

        // Get the current admin user from database to verify assignment
        let adminUser = null;
        try {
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
            return NextResponse.json(
                { success: false, message: 'Admin user not found' },
                { status: 404 }
            );
        }

        // Verify that the employee is either:
        // 1. Directly assigned to the current admin, OR
        // 2. Under a team manager (non-admin manager)
        const isAssignedToCurrentAdmin = employee.managerIds && 
            employee.managerIds.some((managerId: any) => 
                managerId.toString() === adminUser!._id.toString()
            );

        const isUnderTeamManager = async (empId: string): Promise<boolean> => {
            const emp = await User.findById(empId);
            if (!emp || !emp.managerIds || emp.managerIds.length === 0) return false;

            // Check if any of the employee's managers are not admins (team managers)
            for (const managerId of emp.managerIds) {
                const manager = await User.findById(managerId);
                if (manager && manager.role !== 'admin') {
                    return true;
                }
            }

            return false;
        };

        // Allow if employee is assigned to current admin OR under a team manager
        if (!isAssignedToCurrentAdmin && !(await isUnderTeamManager(employeeId))) {
            return NextResponse.json(
                { success: false, message: 'You can only assign tasks to employees assigned to you or under team managers' },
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
        // Use admin's ID as createdBy since admin is creating the task
        const newTask = await Task.create({
            title,
            description,
            category,
            priority: priority || 'Medium',
            startDate: new Date(startDate),
            endDate: endDate ? new Date(endDate) : undefined,
            status: status || 'Pending',
            projectId: projectId || undefined,
            createdBy: adminUser._id, // Admin who created the task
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
