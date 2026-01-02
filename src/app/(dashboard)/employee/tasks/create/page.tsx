'use client';

import React from 'react';
import TaskForm from '@/components/features/tasks/TaskForm';
import Link from 'next/link';

export default function CreateTaskPage() {
    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                        Create New Task
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Add a new task to your schedule.
                    </p>
                </div>
                <Link
                    href="/employee/tasks"
                    className="text-gray-600 hover:text-green-600 font-medium flex items-center gap-2 transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Tasks
                </Link>
            </div>

            <TaskForm />
        </div>
    );
}
