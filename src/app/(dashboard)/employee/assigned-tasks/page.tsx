'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/hooks/useUser';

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
    projectId?: {
        _id: string;
        title: string;
    };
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

// Helper functions for task card styling with enhanced colors
const getPriorityColor = (priority: string) => {
    switch (priority) {
        case 'High': return 'bg-gradient-to-r from-red-50 to-rose-100 text-red-700 border-red-300 shadow-sm';
        case 'Medium': return 'bg-gradient-to-r from-amber-50 to-yellow-100 text-amber-700 border-amber-300 shadow-sm';
        case 'Low': return 'bg-gradient-to-r from-blue-50 to-cyan-100 text-blue-700 border-blue-300 shadow-sm';
        default: return 'bg-gradient-to-r from-gray-50 to-slate-100 text-gray-700 border-gray-300 shadow-sm';
    }
};

const getStatusColor = (status: string) => {
    switch (status) {
        case 'Completed': return 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-md';
        case 'In Progress': return 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md';
        case 'Blocked': return 'bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-md';
        case 'Pending': return 'bg-gradient-to-r from-slate-400 to-gray-500 text-white shadow-md';
        default: return 'bg-gradient-to-r from-gray-400 to-slate-500 text-white shadow-md';
    }
};

// TaskCard component - Enhanced with premium styling
function TaskCard({ task }: { task: Task }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [showFullTitle, setShowFullTitle] = useState(false);
    const [showFullDescription, setShowFullDescription] = useState(false);

    return (
        <div
            className={`group relative bg-white rounded-xl border-2 transition-all duration-300 cursor-pointer overflow-hidden
                ${isExpanded
                    ? 'border-green-400 shadow-2xl shadow-green-100 scale-[1.02] ring-4 ring-green-100'
                    : 'border-gray-200 shadow-lg hover:shadow-2xl hover:border-green-300 hover:-translate-y-1'
                }`}
            onClick={() => setIsExpanded(!isExpanded)}
        >
            {/* Gradient overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 to-teal-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

            <div className="relative p-5">
                <div className="flex justify-between items-start mb-3">
                    <div className="flex-1 pr-4">
                        {/* Badges */}
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className={`text-xs px-3 py-1.5 rounded-full border font-semibold ${getPriorityColor(task.priority)} transition-transform hover:scale-105`}>
                                {task.priority}
                            </span>
                            <span className="text-xs bg-white text-gray-600 border-2 border-gray-200 px-3 py-1.5 rounded-full font-medium hover:border-gray-300 transition-colors">
                                {task.category}
                            </span>
                            {task.projectId && (
                                <span className="text-xs bg-gradient-to-r from-blue-50 to-indigo-100 text-blue-700 border-2 border-blue-200 px-3 py-1.5 rounded-full font-medium hover:border-blue-300 transition-colors">
                                    <svg className="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                    Project: {task.projectId.title}
                                </span>
                            )}
                        </div>

                        {/* Title */}
                        <div className="mb-2">
                            <h3 className="font-bold text-gray-900 text-xl leading-tight group-hover:text-green-700 transition-colors break-words">
                                {!showFullTitle && task.title.length > 60
                                    ? `${task.title.substring(0, 60)}...`
                                    : task.title
                                }
                            </h3>
                            {task.title.length > 60 && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowFullTitle(!showFullTitle);
                                    }}
                                    className="mt-2 text-xs font-bold text-green-600 hover:text-green-700 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-all inline-flex items-center gap-1.5 border border-green-200"
                                >
                                    {showFullTitle ? (
                                        <>
                                            <span>View Less</span>
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" />
                                            </svg>
                                        </>
                                    ) : (
                                        <>
                                            <span>View More</span>
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>

                        {/* Admin Badge */}
                        <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-md">
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                            <span>Assigned by Admin</span>
                        </div>
                    </div>

                    {/* Status and Due Date */}
                    <div className="flex flex-col items-end gap-2.5">
                        <span className={`text-xs px-3 py-1.5 rounded-full font-bold ${getStatusColor(task.status)} transition-transform hover:scale-105`}>
                            {task.status}
                        </span>
                        {task.endDate && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <span className="font-medium">Due: {new Date(task.endDate).toLocaleDateString()}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Start Date */}
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-3 bg-blue-50 px-3 py-2 rounded-lg border border-blue-100">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">Starts: {new Date(task.startDate).toLocaleDateString()}</span>
                </div>

                {/* Description Preview */}
                {!isExpanded && task.description && (
                    <div className="mt-3">
                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
                            {!showFullDescription && task.description.length > 100
                                ? `${task.description.substring(0, 100)}...`
                                : task.description
                            }
                        </p>
                        {task.description.length > 100 && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowFullDescription(!showFullDescription);
                                }}
                                className="mt-3 text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition-all inline-flex items-center gap-2 border border-blue-200"
                            >
                                {showFullDescription ? (
                                    <>
                                        <span>View Less</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" />
                                        </svg>
                                    </>
                                ) : (
                                    <>
                                        <span>View More</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                )}

                {/* Expanded Details */}
                {isExpanded && (
                    <div className="mt-5 pt-5 border-t-2 border-gray-100 space-y-4" onClick={(e) => e.stopPropagation()}>
                        <div className="bg-gradient-to-r from-gray-50 to-slate-50 p-4 rounded-xl border border-gray-200">
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</h4>
                            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{task.description}</p>
                        </div>

                        {(task.status === 'Blocked' || task.status === 'Pending') && task.incompleteReason && (
                            <div className="bg-gradient-to-r from-red-50 to-rose-50 p-4 rounded-xl border-2 border-red-200 shadow-sm">
                                <div className="flex items-start gap-3">
                                    <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                    <div>
                                        <h4 className="text-sm font-bold text-red-800 mb-1">Incomplete Reason</h4>
                                        <p className="text-sm text-red-700">{task.incompleteReason}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-xl border-2 border-purple-200 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center shadow-md">
                                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-purple-600 uppercase tracking-wider">Assigned By</h4>
                                    <p className="text-sm font-bold text-purple-900">Admin</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function AssignedTasksPage() {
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

                if (!data.success || data.user.role !== 'employee') {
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

    useEffect(() => {
        const fetchAssignedTasks = async () => {
            if (!user) return;

            setTasksLoading(true);
            setTasksError(null);

            try {
                const response = await fetch('/api/tasks/assigned');
                const data = await response.json();

                if (data.success) {
                    setTasks(data.data || { today: [], yesterday: [], others: {} });
                } else {
                    setTasksError(data.message || 'Failed to fetch assigned tasks');
                }
            } catch (error) {
                console.error('Error fetching assigned tasks:', error);
                setTasksError('Failed to fetch assigned tasks. Please try again.');
            } finally {
                setTasksLoading(false);
            }
        };

        fetchAssignedTasks();
    }, [user]);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <>
            {/* Enhanced Page Header */}
            <div className="mb-10">
                <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl shadow-2xl p-8 text-white relative overflow-hidden">
                    {/* Decorative background pattern */}
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
                    </div>

                    <div className="relative">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h1 className="text-4xl font-black tracking-tight">
                                Assigned Tasks
                            </h1>
                        </div>
                        <p className="text-green-50 text-lg font-medium mb-4">
                            Tasks assigned to you by the admin
                        </p>
                        {!tasksLoading && !tasksError && tasks && (
                            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/30">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                                    <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                                </svg>
                                <span className="font-bold">
                                    {tasks.today.length + tasks.yesterday.length + Object.values(tasks.others).flat().length} Total Tasks
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Loading State */}
            {tasksLoading && (
                <div className="flex items-center justify-center py-20">
                    <div className="text-center">
                        <div className="relative">
                            <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-200 border-t-green-600 mx-auto"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                        </div>
                        <p className="mt-6 text-gray-700 font-semibold text-lg">Loading assigned tasks...</p>
                        <p className="mt-2 text-gray-500">Please wait while we fetch your tasks</p>
                    </div>
                </div>
            )}

            {/* Error State */}
            {tasksError && !tasksLoading && (
                <div className="bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-200 p-8 rounded-2xl shadow-lg">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-red-900 mb-1">Error Loading Tasks</h3>
                            <p className="text-red-700 font-medium">{tasksError}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Tasks List */}
            {!tasksLoading && !tasksError && tasks && (
                <>
                    {/* Check if there are any tasks */}
                    {tasks.today.length === 0 && tasks.yesterday.length === 0 && Object.keys(tasks.others).length === 0 ? (
                        <div className="text-center py-20 bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-xl border-2 border-gray-100">
                            <div className="relative inline-block mb-6">
                                <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-teal-100 rounded-full flex items-center justify-center mx-auto shadow-lg">
                                    <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                                <div className="absolute -top-2 -right-2 w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center shadow-lg">
                                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">No Assigned Tasks</h3>
                            <p className="text-gray-600 text-lg mb-6">You don't have any tasks assigned by the admin yet.</p>
                            <div className="inline-flex items-center gap-2 text-sm text-gray-500 bg-gray-100 px-4 py-2 rounded-full">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span>Check back later for new assignments</span>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Today's Tasks */}
                            {tasks.today.length > 0 && (
                                <div className="mb-10">
                                    <div className="flex items-center gap-3 mb-5">
                                        <div className="flex-1">
                                            <h3 className="text-gray-700 font-black text-lg uppercase tracking-wider flex items-center gap-2">
                                                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                Today
                                            </h3>
                                            <div className="h-1 bg-gradient-to-r from-green-500 to-teal-500 rounded-full mt-2 w-20" />
                                        </div>
                                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-bold">
                                            {tasks.today.length} {tasks.today.length === 1 ? 'Task' : 'Tasks'}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {tasks.today.map((task) => (
                                            <TaskCard key={task._id} task={task} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Yesterday's Tasks */}
                            {tasks.yesterday.length > 0 && (
                                <div className="mb-10">
                                    <div className="flex items-center gap-3 mb-5">
                                        <div className="flex-1">
                                            <h3 className="text-gray-700 font-black text-lg uppercase tracking-wider flex items-center gap-2">
                                                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                Yesterday
                                            </h3>
                                            <div className="h-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full mt-2 w-20" />
                                        </div>
                                        <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm font-bold">
                                            {tasks.yesterday.length} {tasks.yesterday.length === 1 ? 'Task' : 'Tasks'}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {tasks.yesterday.map((task) => (
                                            <TaskCard key={task._id} task={task} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Other Dates */}
                            {Object.entries(tasks.others)
                                .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
                                .map(([date, taskList]) => (
                                    <div className="mb-10" key={date}>
                                        <div className="flex items-center gap-3 mb-5">
                                            <div className="flex-1">
                                                <h3 className="text-gray-700 font-black text-lg uppercase tracking-wider flex items-center gap-2">
                                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                    {date}
                                                </h3>
                                                <div className="h-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full mt-2 w-20" />
                                            </div>
                                            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold">
                                                {taskList.length} {taskList.length === 1 ? 'Task' : 'Tasks'}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                            {taskList.map((task) => (
                                                <TaskCard key={task._id} task={task} />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                        </>
                    )}
                </>
            )}
        </>
    );
}
