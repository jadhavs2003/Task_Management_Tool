'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import TaskCard, { TaskType } from '@/components/features/tasks/TaskCard';
import AssignTaskModal from '@/components/features/tasks/AssignTaskModal';
import * as XLSX from 'xlsx';

type GroupedTasks = {
    today: TaskType[];
    yesterday: TaskType[];
    others: Record<string, TaskType[]>;
};

export default function EmployeeTasksPage() {
    // Single state for all consolidated tasks
    const [allTasks, setAllTasks] = useState<GroupedTasks | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    // Manager Logic
    const [isManager, setIsManager] = useState(false);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

    // Search and filter state
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('All');
    const [priorityFilter, setPriorityFilter] = useState<string>('All');

    useEffect(() => {
        const fetchAllTasks = async () => {
            // We want to fetch both and merge them
            try {
                const [employeeRes, assignedRes] = await Promise.all([
                    fetch('/api/tasks/employee'),
                    fetch('/api/tasks/assigned')
                ]);

                const employeeData = await employeeRes.json();
                const assignedData = await assignedRes.json();

                // Helper to flatten grouped tasks
                const flattenTasks = (grouped: GroupedTasks): TaskType[] => {
                    if (!grouped) return [];
                    return [
                        ...grouped.today,
                        ...grouped.yesterday,
                        ...Object.values(grouped.others).flat()
                    ];
                };

                let myTasks: TaskType[] = [];
                let assignedTasks: TaskType[] = [];

                if (employeeData.success && employeeData.data) {
                    myTasks = flattenTasks(employeeData.data);
                }

                if (assignedData.success && assignedData.data) {
                    // Mark these as assigned
                    const flatAssigned = flattenTasks(assignedData.data);
                    assignedTasks = flatAssigned.map(t => ({ ...t, isAssigned: true }));
                }

                const merged = [...myTasks, ...assignedTasks];

                // Now re-group them by date logic to match the UI expectation
                // We'll perform local grouping since we destroyed the server grouping to merge
                const grouped: GroupedTasks = {
                    today: [],
                    yesterday: [],
                    others: {}
                };

                const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];

                merged.forEach(task => {
                    const taskDate = new Date(task.startDate).toISOString().split('T')[0];
                    if (taskDate === todayStr) {
                        grouped.today.push(task);
                    } else if (taskDate === yesterdayStr) {
                        grouped.yesterday.push(task);
                    } else {
                        // For others, we might want the key to be the locale string as used in API or consistent format
                        // The original API returned date string keys like '12/10/2023' or '2023-10-12'. 
                        // Let's assume LocaleDateString for display keys
                        const displayDate = new Date(task.startDate).toLocaleDateString('en-GB');
                        if (!grouped.others[displayDate]) {
                            grouped.others[displayDate] = [];
                        }
                        grouped.others[displayDate].push(task);
                    }
                });

                // Sort 'others' by date effectively? The keys are strings, but we sort them on render. 
                // We should sort the arrays inside too, maybe by priority or specific time if available.
                // For now, let's trust the render sort.

                setAllTasks(grouped);

            } catch (error) {
                console.error('Failed to fetch tasks', error);
            } finally {
                setLoading(false);
            }
        };

        const checkManagerStatus = async () => {
            try {
                const response = await fetch('/api/manager/is-manager');
                const data = await response.json();
                if (data.success && data.data.isManager) {
                    setIsManager(true);
                }
            } catch (error) {
                console.error('Error checking manager status', error);
            }
        };

        fetchAllTasks();
        checkManagerStatus();
    }, [refreshTrigger]);

    const handleTaskUpdate = () => {
        // Refresh list after update
        setRefreshTrigger(prev => prev + 1);
    };

    // Export to Excel function with enhanced formatting
    const handleExportToExcel = () => {
        if (!allTasks) return;

        // Flatten all tasks into a single array
        const tasksToExport: TaskType[] = [
            ...allTasks.today,
            ...allTasks.yesterday,
            ...Object.values(allTasks.others).flat()
        ];

        if (tasksToExport.length === 0) {
            alert('No tasks available to export');
            return;
        }

        // Sort tasks by start date (newest first)
        const sortedTasks = [...tasksToExport].sort((a, b) => {
            return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
        });

        // Group tasks by date for better organization
        const tasksByDate: { [key: string]: TaskType[] } = {};
        sortedTasks.forEach(task => {
            const dateKey = new Date(task.startDate).toLocaleDateString('en-GB');
            if (!tasksByDate[dateKey]) {
                tasksByDate[dateKey] = [];
            }
            tasksByDate[dateKey].push(task);
        });

        // Build Excel data with enhanced formatting
        const excelData: any[] = [];
        // Column order
        const columnHeaders = ['Task Date', 'S.No', 'Type', 'Task Title', 'Task Description', 'Category', 'Priority', 'Start Date', 'End Date', 'Status', 'Incomplete Reason'];

        // Add header row
        const headerRow: any = {};
        columnHeaders.forEach(header => {
            headerRow[header] = header;
        });
        excelData.push(headerRow);

        // Add empty row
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
                const row: any = {
                    'Task Date': taskIndex === 0 ? dateKey : '',
                    'S.No': taskIndex + 1,
                    'Type': task.isAssigned ? 'Assigned By Admin' : 'My Task',
                    'Task Title': task.title,
                    'Task Description': task.description,
                    'Category': task.category,
                    'Priority': task.priority,
                    'Start Date': new Date(task.startDate).toLocaleDateString('en-GB'),
                    'End Date': task.endDate ? new Date(task.endDate).toLocaleDateString('en-GB') : 'N/A',
                    'Status': task.status,
                    'Incomplete Reason': task.incompleteReason || 'N/A'
                };
                excelData.push(row);
            });

            if (groupIndex < dateKeys.length - 1) {
                excelData.push(emptyRow);
            }
        });

        const worksheet = XLSX.utils.json_to_sheet(excelData, { skipHeader: true });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Employee Tasks');

        const columnWidths = [
            { wch: 12 },
            { wch: 6 },
            { wch: 15 }, // Type
            { wch: 25 },
            { wch: 40 },
            { wch: 15 },
            { wch: 10 },
            { wch: 12 },
            { wch: 12 },
            { wch: 12 },
            { wch: 30 }
        ];
        worksheet['!cols'] = columnWidths;

        const currentDate = new Date().toISOString().split('T')[0];
        const filename = `Employee_Tasks_${currentDate}.xlsx`;
        XLSX.writeFile(workbook, filename);
    };

    const filterTasks = (taskList: TaskType[]): TaskType[] => {
        return taskList.filter(task => {
            const matchesSearch = searchQuery.trim() === '' ||
                task.title.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
            const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
            return matchesSearch && matchesStatus && matchesPriority;
        });
    };

    const filteredTasks = useMemo(() => {
        if (!allTasks) return null;

        const filteredToday = filterTasks(allTasks.today);
        const filteredYesterday = filterTasks(allTasks.yesterday);

        const filteredOthers: Record<string, TaskType[]> = {};
        Object.entries(allTasks.others).forEach(([date, taskList]) => {
            const filtered = filterTasks(taskList);
            if (filtered.length > 0) {
                filteredOthers[date] = filtered;
            }
        });

        return {
            today: filteredToday,
            yesterday: filteredYesterday,
            others: filteredOthers
        };
    }, [allTasks, searchQuery, statusFilter, priorityFilter]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            </div>
        );
    }

    const renderSection = (title: string, list: TaskType[], isDateKey: boolean = false) => {
        if (!list || list.length === 0) return null;
        return (
            <div className="mb-8" key={title}>
                <h3 className="text-gray-500 font-semibold text-sm uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                    {title}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {list.map(task => (
                        <TaskCard
                            key={task._id}
                            task={task}
                            onUpdate={handleTaskUpdate}
                            isAssigned={task.isAssigned}
                        />
                    ))}
                </div>
            </div>
        );
    };

    const hasTasks = allTasks && (
        allTasks.today.length > 0 ||
        allTasks.yesterday.length > 0 ||
        Object.keys(allTasks.others).length > 0
    );

    const hasFilteredTasks = filteredTasks && (
        filteredTasks.today.length > 0 ||
        filteredTasks.yesterday.length > 0 ||
        Object.keys(filteredTasks.others).length > 0
    );

    const isFilterActive = searchQuery.trim() !== '' || statusFilter !== 'All' || priorityFilter !== 'All';

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                        My Tasks
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Manage your daily tasks and assignments.
                    </p>
                </div>
                <div className="flex gap-2">
                    {/* {isManager && (
                        <button
                            onClick={() => setIsAssignModalOpen(true)}
                            className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transform hover:scale-105 transition-all duration-200"
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Assign Task
                        </button>
                    )} */}
                    <button
                        onClick={handleExportToExcel}
                        disabled={!hasTasks}
                        className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-md"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Export to Excel
                    </button>
                </div>
            </div>

            {/* Search and Filter Section */}
            {hasTasks && (
                <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-xl shadow-sm border border-green-100 p-6 mb-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        {/* Search Bar */}
                        <div className="lg:col-span-1">
                            <label htmlFor="search" className="block text-sm font-medium text-gray-900 mb-2">
                                Search Tasks
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                                <input
                                    type="text"
                                    id="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search by title..."
                                    className="block w-full pl-10 pr-10 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                    >
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Status Filter */}
                        <div className="lg:col-span-1">
                            <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-900 mb-2">
                                Filter by Status
                            </label>
                            <div className="relative">
                                <select
                                    id="statusFilter"
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="block w-full px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white appearance-none cursor-pointer"
                                >
                                    <option value="All">All Status</option>
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Hold">Hold</option>
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Priority Filter */}
                        <div className="lg:col-span-1">
                            <label htmlFor="priorityFilter" className="block text-sm font-medium text-gray-900 mb-2">
                                Filter by Priority
                            </label>
                            <div className="relative">
                                <select
                                    id="priorityFilter"
                                    value={priorityFilter}
                                    onChange={(e) => setPriorityFilter(e.target.value)}
                                    className="block w-full px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white appearance-none cursor-pointer"
                                >
                                    <option value="All">All Priorities</option>
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Clear Filters Button */}
                    {isFilterActive && (
                        <div className="mt-4 flex items-center justify-between">
                            <p className="text-sm text-gray-600">
                                Showing filtered results
                            </p>
                            <button
                                onClick={() => {
                                    setSearchQuery('');
                                    setStatusFilter('All');
                                    setPriorityFilter('All');
                                }}
                                className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                            >
                                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                                Clear Filters
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Tasks Display */}
            {!hasTasks ? (
                <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
                    <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No tasks found</h3>
                    <p className="text-gray-500 mt-1">You don't have any tasks created or assigned yet.</p>
                </div>
            ) : !hasFilteredTasks ? (
                <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
                    <div className="bg-yellow-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No tasks match your filters</h3>
                    <p className="text-gray-500 mt-1 mb-6">
                        Try adjusting your search or filter criteria to find what you're looking for.
                    </p>
                    <button
                        onClick={() => {
                            setSearchQuery('');
                            setStatusFilter('All');
                            setPriorityFilter('All');
                        }}
                        className="text-green-600 font-medium hover:text-green-700 underline"
                    >
                        Clear All Filters
                    </button>
                </div>
            ) : (
                <>
                    {/* Consolidate All Tasks */}
                    {filteredTasks && (
                        <>
                            {renderSection('Today', filteredTasks.today)}
                            {renderSection('Yesterday', filteredTasks.yesterday)}
                            {Object.entries(filteredTasks.others)
                                .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
                                .map(([date, list]) => renderSection(date, list, true))
                            }
                        </>
                    )}
                </>
            )}

            <AssignTaskModal
                isOpen={isAssignModalOpen}
                onClose={() => setIsAssignModalOpen(false)}
                onSuccess={() => {
                    setRefreshTrigger(prev => prev + 1);
                }}
            />
        </div>
    );
}
