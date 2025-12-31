import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/database';
import Task, { ITask } from '@/models/Task';
import { ApiResponse } from '@/types';

/**
 * GET /api/admin/tasks
 * Get all tasks (admin only)
 * Fetches all tasks from the database grouped by date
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

        // Fetch all tasks from database
        const tasks = await Task.find({})
            .sort({ startDate: -1 })
            .populate('createdBy', 'firstName lastName email')
            .populate('assignedTo', 'firstName lastName email')
            .lean();

        // Group tasks by date (same logic as employee tasks)
        const groupedTasks: Record<string, ITask[]> = {
            Today: [],
            Yesterday: [],
        };

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const tasksByDate: Record<string, ITask[]> = {};

        tasks.forEach((task: any) => {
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

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: 'Tasks fetched successfully',
                data: {
                    today: groupedTasks['Today'] || [],
                    yesterday: groupedTasks['Yesterday'] || [],
                    others: tasksByDate,
                    totalCount: tasks.length
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error('Admin Tasks API error:', error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                message: 'Failed to fetch tasks'
            },
            { status: 500 }
        );
    }
}
