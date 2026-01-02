import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { connectDB } from '@/lib/database';
import Task from '@/models/Task';
import { ApiResponse } from '@/types';

/**
 * GET /api/employee/dashboard/stats
 * Get employee-specific dashboard statistics
 * Returns aggregated task data for the logged-in employee
 */
export async function GET(_request: NextRequest) {
    try {
        // Verify authentication
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Ensure only employees can access this endpoint
        if (user.role !== 'employee') {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Employee access required' },
                { status: 403 }
            );
        }

        // Connect to database
        await connectDB();

        // Fetch all task statistics for the logged-in employee in parallel
         const [
             totalTasks,
             pendingTasks,
             inProgressTasks,
             completedTasks,
             holdTasks,
             recentTasks
         ] = await Promise.all([
             // Task statistics for this employee
             Task.countDocuments({ createdBy: user.userId }),
             Task.countDocuments({ createdBy: user.userId, status: 'Pending' }),
             Task.countDocuments({ createdBy: user.userId, status: 'In Progress' }),
             Task.countDocuments({ createdBy: user.userId, status: 'Completed' }),
             Task.countDocuments({ createdBy: user.userId, status: 'Hold' }),

            // Recent tasks (last 5)
            Task.find({ createdBy: user.userId })
                .select('title status priority startDate endDate')
                .sort({ createdAt: -1 })
                .limit(5)
                .lean()
        ]);

        // Calculate task completion rate
        const completionRate = totalTasks > 0
            ? Math.round((completedTasks / totalTasks) * 100)
            : 0;

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: 'Employee dashboard statistics fetched successfully',
                data: {
                    tasks: {
                        total: totalTasks,
                        pending: pendingTasks,
                        inProgress: inProgressTasks,
                        completed: completedTasks,
                        hold: holdTasks,
                        completionRate,
                    },
                    recent: {
                        tasks: recentTasks,
                    },
                },
            },
            { status: 200 }
        );
    } catch (error: unknown) {
        console.error('Employee Dashboard Stats API error:', error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                message: 'Failed to fetch employee dashboard statistics'
            },
            { status: 500 }
        );
    }
}
