'use client';

import React, { useState } from 'react';
// We can't import Mongoose model in client component easily due to edge cases, so let's define Interface locally or in types
// Actually I should have a shared type file. I'll define a local interface for now or use the one from api response.

// Update interface if needed, or just add prop
export interface TaskType {
    _id: string;
    title: string;
    description: string;
    category: string;
    priority: string;
    startDate: string;
    endDate?: string;
    status: string;
    incompleteReason?: string;
    isAssigned?: boolean; // Added optional property
}

interface TaskCardProps {
    task: TaskType;
    onUpdate: (task: TaskType) => void;
    isAssigned?: boolean;
}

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

export default function TaskCard({ task, onUpdate, isAssigned }: TaskCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editStatus, setEditStatus] = useState(task.status);
    const [editReason, setEditReason] = useState(task.incompleteReason || '');
    const [updating, setUpdating] = useState(false);
    const [showFullDescription, setShowFullDescription] = useState(false);
    const [showFullTitle, setShowFullTitle] = useState(false);

    const handleSaveStatus = async (e: React.MouseEvent) => {
        e.stopPropagation();
        setUpdating(true);
        try {
            const res = await fetch(`/api/tasks/${task._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: editStatus,
                    incompleteReason: (editStatus === 'Pending' || editStatus === 'Hold') ? editReason : undefined
                }),
            });
            const data = await res.json();
            if (data.success) {
                onUpdate(data.task); // Notify parent to refresh or update local state
                setIsEditing(false);
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error('Update failed', error);
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div
            className={`bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden ${isExpanded ? 'ring-2 ring-green-500' : ''}`}
            onClick={() => !isEditing && setIsExpanded(!isExpanded)}
        >
            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${getPriorityColor(task.priority)} font-medium`}>
                                {task.priority}
                            </span>
                            <span className="text-xs text-gray-500 border border-gray-200 px-2 py-0.5 rounded-full">
                                {task.category}
                            </span>
                            {(isAssigned || task.isAssigned) && (
                                <span className="text-xs bg-purple-100 text-purple-800 border border-purple-200 px-2 py-0.5 rounded-full font-medium inline-flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                    </svg>
                                    Assigned by Admin
                                </span>
                            )}
                        </div>
                        <h3 className="font-semibold text-gray-900 text-lg leading-tight">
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
                                className="mt-1 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors inline-flex items-center gap-1"
                            >
                                {showFullTitle ? (
                                    <>
                                        View Less
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" />
                                        </svg>
                                    </>
                                ) : (
                                    <>
                                        View More
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        )}
                    </div>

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
                </div>

                {/* Condensed View Details - Start Date */}
                <div className="text-sm text-gray-500 mb-2">
                    Starts: {new Date(task.startDate).toLocaleDateString()}
                </div>

                {/* Description Preview with View More/Less Toggle */}
                {!isExpanded && task.description && (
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
                )}

                {/* Expanded Details */}
                {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-gray-100 animate-fadeIn" onClick={(e) => e.stopPropagation()}>
                        <p className="text-gray-700 mb-4 whitespace-pre-wrap">{task.description}</p>

                        {(task.status === 'Pending' || task.status === 'Hold') && task.incompleteReason && (
                            <div className={`${task.status === 'Pending' ? 'bg-red-50 text-red-800 border-red-100' : 'bg-orange-50 text-orange-800 border-orange-100'} p-3 rounded-lg mb-4 text-sm border`}>
                                <strong>{task.status === 'Pending' ? 'Incomplete Reason' : 'Hold Reason'}:</strong> {task.incompleteReason}
                            </div>
                        )}

                        <div className="flex justify-end gap-2">
                            {!isEditing ? (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="px-4 py-2 text-sm font-medium text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                                >
                                    Update Status
                                </button>
                            ) : (
                                <div className="w-full bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    <h4 className="text-sm font-medium text-gray-900 mb-3">Update Task Status</h4>
                                    <div className="grid grid-cols-1 gap-3">
                                        <select
                                            value={editStatus}
                                            onChange={(e) => setEditStatus(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Hold">Hold</option>
                                        </select>

                                        {(editStatus === 'Pending' || editStatus === 'Hold') && (
                                            <textarea
                                                rows={2}
                                                placeholder={`${editStatus === 'Pending' ? 'Incomplete' : 'Hold'} Reason (Optional)`}
                                                value={editReason}
                                                onChange={(e) => setEditReason(e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                                            />
                                        )}

                                        <div className="flex justify-end gap-2 mt-2">
                                            <button
                                                onClick={() => setIsEditing(false)}
                                                className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={handleSaveStatus}
                                                disabled={updating}
                                                className="px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50"
                                            >
                                                {updating ? 'Saving...' : 'Save Changes'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
