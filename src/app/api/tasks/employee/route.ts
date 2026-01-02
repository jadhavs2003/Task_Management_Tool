import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { connectDB } from '@/lib/database';
import Task, { ITask } from '@/models/Task';

export async function GET(_req: NextRequest) {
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

        // Fetch tasks for the logged-in user
        // Show tasks created by me ONLY IF they are not assigned to someone else
        const tasks = await Task.find({
            createdBy: user.userId,
            $or: [
                { assignedTo: { $exists: false } },
                { assignedTo: null },
                { assignedTo: user.userId }
            ]
        })
            .sort({ startDate: -1 })
            .exec();

        // Group tasks by date
        const groupedTasks: Record<string, ITask[]> = {
            Today: [],
            Yesterday: [],
            Upcoming: [], // Added Upcoming for future tasks
            Older: []    // Logic to be refined below
        };

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const tasksByDate: Record<string, ITask[]> = {};

        tasks.forEach((task) => {
            const taskDate = new Date(task.startDate);
            taskDate.setHours(0, 0, 0, 0);

            if (taskDate.getTime() === today.getTime()) {
                if (!groupedTasks['Today']) groupedTasks['Today'] = [];
                groupedTasks['Today'].push(task);
            } else if (taskDate.getTime() === yesterday.getTime()) {
                if (!groupedTasks['Yesterday']) groupedTasks['Yesterday'] = [];
                groupedTasks['Yesterday'].push(task);
            } else {
                // Return formatted date string
                const dateString = taskDate.toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                });

                if (!tasksByDate[dateString]) {
                    tasksByDate[dateString] = [];
                }
                tasksByDate[dateString].push(task);
            }
        });

        return NextResponse.json(
            {
                success: true,
                data: {
                    today: groupedTasks['Today'] || [],
                    yesterday: groupedTasks['Yesterday'] || [],
                    others: tasksByDate
                }
            },
            { status: 200 }
        );
    } catch (error: unknown) {
        console.error('Fetch Employee Tasks Error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
        return NextResponse.json(
            { success: false, message: errorMessage },
            { status: 500 }
        );
    }
}
