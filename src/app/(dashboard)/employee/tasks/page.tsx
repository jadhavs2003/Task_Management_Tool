'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import TaskCard, { TaskType } from '@/components/features/tasks/TaskCard';

type GroupedTasks = {
    today: TaskType[];
    yesterday: TaskType[];
    others: Record<string, TaskType[]>;
};

export default function EmployeeTasksPage() {
    const [tasks, setTasks] = useState<GroupedTasks | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const res = await fetch('/api/tasks/employee');
                const data = await res.json();
                if (data.success) {
                    setTasks(data.data);
                }
            } catch (error) {
                console.error('Failed to fetch tasks', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTasks();
    }, [refreshTrigger]);

    const handleTaskUpdate = () => {
        // Refresh list after update
        setRefreshTrigger(prev => prev + 1);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            </div>
        );
    } // END: loading

    // Helper to render a section
    const renderSection = (title: string, list: TaskType[], isDateKey: boolean = false) => {
        if (!list || list.length === 0) return null;
        return (
            <div className="mb-8" key={title}>
                <h3 className="text-gray-500 font-semibold text-sm uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                    {title}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {list.map(task => (
                        <TaskCard key={task._id} task={task} onUpdate={handleTaskUpdate} />
                    ))}
                </div>
            </div>
        );
    };

    const hasTasks = tasks && (
        tasks.today.length > 0 ||
        tasks.yesterday.length > 0 ||
        Object.keys(tasks.others).length > 0
    );

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                        My Tasks
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Manage your daily tasks and track progress.
                    </p>
                </div>
                <Link
                    href="/employee/tasks/create"
                    className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Create New Task
                </Link>
            </div>

            {!hasTasks ? (
                <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
                    <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No tasks found</h3>
                    <p className="text-gray-500 mt-1 mb-6">Get started by creating your first task.</p>
                    <Link
                        href="/employee/tasks/create"
                        className="text-green-600 font-medium hover:text-green-700 underline"
                    >
                        Create a Task
                    </Link>
                </div>
            ) : (
                <>
                    {renderSection('Today', tasks!.today)}
                    {renderSection('Yesterday', tasks!.yesterday)}
                    {/* Others - Grouped by Date */}
                    {Object.entries(tasks!.others)
                        .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime()) // Sort by newest date
                        .map(([date, list]) => renderSection(date, list, true))
                    }
                </>
            )}
        </div>
    );
}
