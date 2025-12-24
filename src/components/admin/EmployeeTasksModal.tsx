import { useState } from 'react';
import TaskCardAdmin from './TaskCardAdmin';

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

interface EmployeeTasksModalProps {
    isOpen: boolean;
    onClose: () => void;
    employeeName: string;
    employeeEmail: string;
    tasks: Task[];
}

export default function EmployeeTasksModal({ isOpen, onClose, employeeName, employeeEmail, tasks }: EmployeeTasksModalProps) {
    const [sortBy, setSortBy] = useState<'date' | 'status' | 'priority'>('date');
    const [filterStatus, setFilterStatus] = useState<string>('all');

    if (!isOpen) return null;

    // Sort tasks
    const sortedTasks = [...tasks].sort((a, b) => {
        switch (sortBy) {
            case 'date':
                return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
            case 'status':
                return a.status.localeCompare(b.status);
            case 'priority':
                const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
                return (priorityOrder[b.priority as keyof typeof priorityOrder] || 0) -
                       (priorityOrder[a.priority as keyof typeof priorityOrder] || 0);
            default:
                return 0;
        }
    });

    // Filter tasks
    const filteredTasks = filterStatus === 'all'
        ? sortedTasks
        : sortedTasks.filter(task => task.status === filterStatus);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-white">Tasks by {employeeName}</h2>
                        <p className="text-green-100 text-sm">{employeeEmail}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Filters and Sort */}
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Sort by</label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as 'date' | 'status' | 'priority')}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                >
                                    <option value="date">Date</option>
                                    <option value="status">Status</option>
                                    <option value="priority">Priority</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Status</label>
                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                >
                                    <option value="all">All Status</option>
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Blocked">Blocked</option>
                                </select>
                            </div>
                        </div>
                        <div className="text-sm text-gray-600">
                            Showing {filteredTasks.length} of {tasks.length} tasks
                        </div>
                    </div>
                </div>

                {/* Tasks Content */}
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                    {filteredTasks.length === 0 ? (
                        <div className="text-center py-12">
                            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No tasks found</h3>
                            <p className="text-gray-600">
                                {filterStatus === 'all'
                                    ? `${employeeName} hasn't created any tasks yet.`
                                    : `No tasks with status "${filterStatus}".`
                                }
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredTasks.map((task) => (
                                <TaskCardAdmin key={task._id} task={task} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}