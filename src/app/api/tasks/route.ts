import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { connectDB } from '@/lib/database';
import Task from '@/models/Task';

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        // Verify authentication
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json(
                { success: false, message: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await req.json();
        const {
            title,
            description,
            category,
            priority,
            startDate,
            endDate,
            status,
            incompleteReason,
            projectId,
            assignedTo,
        } = body;

        // Basic validation
        if (!title || !description || !category || !startDate) {
            return NextResponse.json(
                { success: false, message: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Create task
        const newTask = await Task.create({
            title,
            description,
            category,
            priority,
            startDate: new Date(startDate),
            endDate: endDate ? new Date(endDate) : undefined,
            status: status || 'Pending',
            incompleteReason,
            createdBy: user.userId,
            projectId: projectId || undefined,
            assignedTo: assignedTo || undefined,
        });

        return NextResponse.json(
            { success: true, message: 'Task created successfully', task: newTask },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error('Create Task Error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
        return NextResponse.json(
            { success: false, message: errorMessage },
            { status: 500 }
        );
    }
}
