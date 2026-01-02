import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/database';
import { User } from '@/models';
import Task from '@/models/Task';
import { ApiResponse } from '@/types';

/**
 * GET /api/admin/dashboard/stats
 * Get dashboard statistics (admin only)
 * Returns aggregated data for dashboard overview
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

        // Fetch all statistics in parallel for better performance
         const [
             totalEmployees,
             activeEmployees,
             totalTasks,
             pendingTasks,
             inProgressTasks,
             completedTasks,
             holdTasks,
             recentEmployees,
             recentTasks
         ] = await Promise.all([
             // Employee statistics
             User.countDocuments({ role: 'employee' }),
             User.countDocuments({ role: 'employee', isActive: true }),

             // Task statistics
             Task.countDocuments({}),
             Task.countDocuments({ status: 'Pending' }),
             Task.countDocuments({ status: 'In Progress' }),
             Task.countDocuments({ status: 'Completed' }),
             Task.countDocuments({ status: 'Hold' }),

            // Recent employees (last 5)
            User.find({ role: 'employee' })
                .select('firstName lastName email createdAt isActive')
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            // Recent tasks (last 5)
            Task.find({})
                .select('title status priority startDate createdBy')
                .populate('createdBy', 'firstName lastName')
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
                message: 'Dashboard statistics fetched successfully',
                data: {
                    employees: {
                        total: totalEmployees,
                        active: activeEmployees,
                        inactive: totalEmployees - activeEmployees,
                    },
                    tasks: {
                        total: totalTasks,
                        pending: pendingTasks,
                        inProgress: inProgressTasks,
                        completed: completedTasks,
                        hold: holdTasks,
                        completionRate,
                    },
                    recent: {
                        employees: recentEmployees,
                        tasks: recentTasks,
                    },
                },
            },
            { status: 200 }
        );
    } catch (error: unknown) {
        console.error('Dashboard Stats API error:', error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                message: 'Failed to fetch dashboard statistics'
            },
            { status: 500 }
        );
    }
}
