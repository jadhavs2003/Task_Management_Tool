'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import TaskCardAdmin from '@/components/admin/TaskCardAdmin';
import * as XLSX from 'xlsx';

interface User {
    userId: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
}

interface Task {
    _id: string;
    title: string;
    description: string;
    category: string;
    priority: string;
    startDate: string;
    endDate?: string;
    status: string;
    incompleteReason?: string;
    createdBy?: {
        firstName: string;
        lastName: string;
        email: string;
    };
}

interface GroupedTasks {
    today: Task[];
    yesterday: Task[];
    others: Record<string, Task[]>;
}

export default function AdminTasksPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [tasks, setTasks] = useState<GroupedTasks | null>(null);
    const [tasksLoading, setTasksLoading] = useState(false);
    const [tasksError, setTasksError] = useState<string | null>(null);

    useEffect(() => {
        const verifyAuth = async () => {
            try {
                const response = await fetch('/api/auth/verify');
                const data = await response.json();

                if (!data.success || data.user.role !== 'admin') {
                    router.push('/login');
                    return;
                }

                setUser(data.user);
            } catch (error) {
                console.error('Auth verification error:', error);
                router.push('/login');
            } finally {
                setLoading(false);
            }
        };

        verifyAuth();
    }, [router]);

    // Fetch tasks
    useEffect(() => {
        const fetchTasks = async () => {
            setTasksLoading(true);
            setTasksError(null);

            try {
                const response = await fetch('/api/admin/tasks');
                const data = await response.json();

                if (data.success) {
                    setTasks(data.data || { today: [], yesterday: [], others: {} });
                } else {
                    setTasksError(data.message || 'Failed to fetch tasks');
                }
            } catch (error) {
                console.error('Error fetching tasks:', error);
                setTasksError('Failed to fetch tasks. Please try again.');
            } finally {
                setTasksLoading(false);
            }
        };

        if (user) {
            fetchTasks();
        }
    }, [user]);

    // Export to Excel function with enhanced formatting
    const handleExportToExcel = () => {
        if (!tasks) return;

        // Flatten all tasks into a single array
        const allTasks: Task[] = [
            ...tasks.today,
            ...tasks.yesterday,
            ...Object.values(tasks.others).flat()
        ];

        if (allTasks.length === 0) {
            alert('No tasks available to export');
            return;
        }

        // Sort tasks by start date (newest first) to ensure tasks with same date are consecutive
        const sortedTasks = [...allTasks].sort((a, b) => {
            return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
        });

        // Group tasks by date for better organization
        const tasksByDate: { [key: string]: Task[] } = {};
        sortedTasks.forEach(task => {
            const dateKey = new Date(task.startDate).toLocaleDateString('en-GB');
            if (!tasksByDate[dateKey]) {
                tasksByDate[dateKey] = [];
            }
            tasksByDate[dateKey].push(task);
        });

        // Build Excel data with enhanced formatting
        const excelData: any[] = [];
        // Column order: Task Date first, then S.No
        const columnHeaders = ['Task Date', 'S.No', 'Task Title', 'Task Description', 'Category', 'Priority', 'Start Date', 'End Date', 'Status', 'Incomplete Reason', 'Created By'];

        // Add header row
        const headerRow: any = {};
        columnHeaders.forEach(header => {
            headerRow[header] = header;
        });
        excelData.push(headerRow);

        // Add empty row after header for better readability
        const emptyRow: any = {};
        columnHeaders.forEach(header => {
            emptyRow[header] = '';
        });
        excelData.push(emptyRow);

        // Process each date group
        const dateKeys = Object.keys(tasksByDate).sort((a, b) => {
            const dateA = a.split('/').reverse().join('-');
            const dateB = b.split('/').reverse().join('-');
            return dateB.localeCompare(dateA); // Newest first
        });

        dateKeys.forEach((dateKey, groupIndex) => {
            const tasksInGroup = tasksByDate[dateKey];

            tasksInGroup.forEach((task, taskIndex) => {
                const createdBy = task.createdBy
                    ? `${task.createdBy.firstName} ${task.createdBy.lastName} (${task.createdBy.email})`
                    : 'N/A';

                const row: any = {
                    'Task Date': taskIndex === 0 ? dateKey : '', // Show date only for first task in group
                    'S.No': taskIndex + 1, // Date-wise serial number (resets for each date)
                    'Task Title': task.title,
                    'Task Description': task.description,
                    'Category': task.category,
                    'Priority': task.priority,
                    'Start Date': new Date(task.startDate).toLocaleDateString('en-GB'),
                    'End Date': task.endDate ? new Date(task.endDate).toLocaleDateString('en-GB') : 'N/A',
                    'Status': task.status,
                    'Incomplete Reason': task.incompleteReason || 'N/A',
                    'Created By': createdBy
                };
                excelData.push(row);
            });

            // Add empty row between date groups (except after the last group)
            if (groupIndex < dateKeys.length - 1) {
                excelData.push(emptyRow);
            }
        });

        // Create worksheet from the structured data
        const worksheet = XLSX.utils.json_to_sheet(excelData, { skipHeader: true });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'All Tasks');

        // Set column widths for better readability
        const columnWidths = [
            { wch: 12 }, // Task Date
            { wch: 6 },  // S.No
            { wch: 25 }, // Task Title
            { wch: 40 }, // Task Description
            { wch: 15 }, // Category
            { wch: 10 }, // Priority
            { wch: 12 }, // Start Date
            { wch: 12 }, // End Date
            { wch: 12 }, // Status
            { wch: 30 }, // Incomplete Reason
            { wch: 35 }  // Created By
        ];
        worksheet['!cols'] = columnWidths;

        // Generate filename with current date
        const currentDate = new Date().toISOString().split('T')[0];
        const filename = `Admin_All_Tasks_${currentDate}.xlsx`;

        // Download the file
        XLSX.writeFile(workbook, filename);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <div>
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                        All Tasks
                    </h1>
                    <p className="text-gray-600 mt-2">
                        View and manage all tasks in the system
                    </p>
                </div>
                <button
                    onClick={handleExportToExcel}
                    disabled={!tasks || (tasks.today.length === 0 && tasks.yesterday.length === 0 && Object.keys(tasks.others).length === 0)}
                    className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-md"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Export to Excel
                </button>
            </div>

            {/* Loading State */}
            {tasksLoading && (
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                        <p className="mt-4 text-gray-600 font-medium">Loading tasks...</p>
                    </div>
                </div>
            )}

            {/* Error State */}
            {tasksError && !tasksLoading && (
                <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
                    <div className="flex items-center">
                        <svg className="w-6 h-6 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-red-700 font-medium">{tasksError}</p>
                    </div>
                </div>
            )}

            {/* Tasks List - Using Employee Dashboard Pattern */}
            {!tasksLoading && !tasksError && tasks && (
                <>
                    {/* Check if there are any tasks */}
                    {tasks.today.length === 0 && tasks.yesterday.length === 0 && Object.keys(tasks.others).length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
                            <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900">No tasks found</h3>
                            <p className="text-gray-500 mt-1">No tasks have been created in the system yet.</p>
                        </div>
                    ) : (
                        <>
                            {/* Today's Tasks */}
                            {tasks.today.length > 0 && (
                                <div className="mb-8">
                                    <h3 className="text-gray-500 font-semibold text-sm uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                                        Today
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {tasks.today.map((task) => (
                                            <TaskCardAdmin key={task._id} task={task} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Yesterday's Tasks */}
                            {tasks.yesterday.length > 0 && (
                                <div className="mb-8">
                                    <h3 className="text-gray-500 font-semibold text-sm uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                                        Yesterday
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {tasks.yesterday.map((task) => (
                                            <TaskCardAdmin key={task._id} task={task} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Other Dates */}
                            {Object.entries(tasks.others)
                                .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
                                .map(([date, taskList]) => (
                                    <div className="mb-8" key={date}>
                                        <h3 className="text-gray-500 font-semibold text-sm uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                                            {date}
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {taskList.map((task) => (
                                                <TaskCardAdmin key={task._id} task={task} />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                        </>
                    )}
                </>
            )}
        </div>
    );
}