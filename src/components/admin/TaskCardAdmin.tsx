import { useState } from 'react';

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
    assignedTo?: {
        firstName: string;
        lastName: string;
        email: string;
    };
}

// Helper functions for task card styling
const getPriorityColor = (priority: string) => {
    switch (priority) {
        case 'High': return 'bg-red-100 text-red-800 border-red-200';
        case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'Low': return 'bg-blue-100 text-blue-800 border-blue-200';
        default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
};

const getStatusColor = (status: string) => {
    switch (status) {
        case 'Completed': return 'bg-green-100 text-green-800';
        case 'In Progress': return 'bg-blue-100 text-blue-800';
        case 'Pending': return 'bg-gray-100 text-gray-800';
        case 'Hold': return 'bg-orange-100 text-orange-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

// TaskCardAdmin component - Read-only view for admin
export default function TaskCardAdmin({ task }: { task: Task }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [showFullDescription, setShowFullDescription] = useState(false);

    return (
        <div
            className={`bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden ${isExpanded ? 'ring-2 ring-green-500' : ''}`}
            onClick={() => setIsExpanded(!isExpanded)}
        >
            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${getPriorityColor(task.priority)} font-medium`}>
                                {task.priority}
                            </span>
                            <span className="text-xs text-gray-500 border border-gray-200 px-2 py-0.5 rounded-full">
                                {task.category}
                            </span>
                        </div>
                        <h3 className="font-semibold text-gray-900 text-lg leading-tight">{task.title}</h3>
                        {
                            task.assignedTo ? (
                                <p className="text-xs text-blue-600 mt-1 font-medium">
                                    Assigned to: {task.assignedTo.firstName} {task.assignedTo.lastName}
                                </p>
                            ) : (
                                task.createdBy && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        By: {task.createdBy.firstName} {task.createdBy.lastName}
                                    </p>
                                )
                            )
                        }
                    </div >

                    <div className="flex flex-col items-end gap-2">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(task.status)}`}>
                            {task.status}
                        </span>
                        {task.endDate && (
                            <span className="text-xs text-gray-500">
                                Due: {new Date(task.endDate).toLocaleDateString()}
                            </span>
                        )}
                    </div>
                </div >

                {/* Condensed View Details - Start Date */}
                < div className="text-sm text-gray-500 mb-2" >
                    Starts: {new Date(task.startDate).toLocaleDateString()}
                </div >

                {/* Description Preview with View More/Less Toggle */}
                {
                    !isExpanded && task.description && (
                        <div className="mt-2">
                            <p className="text-sm text-gray-600 whitespace-pre-wrap break-words">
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
                                    className="mt-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors inline-flex items-center gap-1"
                                >
                                    {showFullDescription ? (
                                        <>
                                            View Less
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" />
                                            </svg>
                                        </>
                                    ) : (
                                        <>
                                            View More
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    )
                }

                {/* Expanded Details */}
                {
                    isExpanded && (
                        <div className="mt-4 pt-4 border-t border-gray-100 animate-fadeIn" onClick={(e) => e.stopPropagation()}>
                            <p className="text-gray-700 mb-4 whitespace-pre-wrap">{task.description}</p>

                            {(task.status === 'Pending' || task.status === 'Hold') && task.incompleteReason && (
                                <div className={`${task.status === 'Pending' ? 'bg-red-50 text-red-800 border-red-100' : 'bg-orange-50 text-orange-800 border-orange-100'} p-3 rounded-lg mb-4 text-sm border`}>
                                    <strong>{task.status === 'Pending' ? 'Incomplete Reason' : 'Hold Reason'}:</strong> {task.incompleteReason}
                                </div>
                            )}

                            {task.assignedTo && (
                                <div className="bg-blue-50 p-3 rounded-lg mb-4 text-sm text-blue-800 border border-blue-100">
                                    <strong>Assigned to:</strong> {task.assignedTo.firstName} {task.assignedTo.lastName} ({task.assignedTo.email})
                                </div>
                            )}

                            {task.createdBy && (
                                <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-700 border border-gray-100">
                                    <strong>Created by:</strong> {task.createdBy.firstName} {task.createdBy.lastName} ({task.createdBy.email})
                                </div>
                            )}
                        </div>
                    )
                }
            </div >
        </div >
    );
}