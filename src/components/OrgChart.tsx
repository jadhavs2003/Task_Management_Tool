'use client';

import { useState } from 'react';

interface HierarchyUser {
    _id: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    role: string;
    managerId: string | null;
    managerInfo?: {
        firstName: string;
        middleName?: string;
        lastName: string;
        email: string;
    } | null;
    department?: string;
    position?: string;
    isActive: boolean;
    subordinates: HierarchyUser[];
}

// Org Chart Node Component - Displays a single user box
function OrgChartNode({ user, onSelectUser }: { user: HierarchyUser; onSelectUser: (userId: string) => void }) {
    const getFullName = (u: HierarchyUser) => {
        return `${u.firstName}${u.middleName ? ' ' + u.middleName : ''} ${u.lastName}`;
    };

    const getNodeColor = (user: HierarchyUser) => {
        // Color based on hierarchy level
        if (user.role === 'admin') {
            return 'bg-blue-100 border-blue-400 text-blue-900';
        } else if (user.subordinates.length > 0) {
            return 'bg-green-100 border-green-400 text-green-900';
        } else {
            return 'bg-yellow-100 border-yellow-400 text-yellow-900';
        }
    };

    return (
        <div className="flex flex-col items-center">
            {/* User Box */}
            <div
                onClick={() => onSelectUser(user._id)}
                className={`px-6 py-4 border-2 rounded-lg cursor-pointer hover:shadow-lg transition-all duration-200 min-w-[200px] text-center ${getNodeColor(user)}`}
            >
                <div className="font-bold text-lg">{getFullName(user)}</div>
                <div className="text-sm mt-1">
                    ({user.position || user.role})
                </div>
                {user.department && (
                    <div className="text-xs mt-1 opacity-75">
                        {user.department}
                    </div>
                )}
            </div>

            {/* Children Container */}
            {user.subordinates.length > 0 && (
                <div className="flex flex-col items-center mt-8">
                    {/* Vertical Line Down */}
                    <div className="w-0.5 h-8 bg-gray-400"></div>

                    {/* Horizontal Line */}
                    {user.subordinates.length > 1 && (
                        <div className="relative w-full flex justify-center">
                            <div
                                className="h-0.5 bg-gray-400 absolute"
                                style={{
                                    width: `${(user.subordinates.length - 1) * 250}px`,
                                    top: '0'
                                }}
                            ></div>
                        </div>
                    )}

                    {/* Children Nodes */}
                    <div className="flex gap-8 mt-0">
                        {user.subordinates.map((child) => (
                            <div key={child._id} className="flex flex-col items-center">
                                {/* Vertical Line to Child */}
                                <div className="w-0.5 h-8 bg-gray-400"></div>

                                {/* Recursive Child Node */}
                                <OrgChartNode user={child} onSelectUser={onSelectUser} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// Main Org Chart Component
export default function OrgChart({ hierarchy, onSelectUser }: { hierarchy: HierarchyUser[]; onSelectUser: (userId: string) => void }) {
    return (
        <div className="overflow-x-auto pb-8">
            <div className="inline-flex flex-col items-center min-w-full p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-8">Organization Chart</h2>

                {hierarchy.length === 0 ? (
                    <div className="text-center py-12">
                        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Hierarchy Defined</h3>
                        <p className="text-gray-600">Start by assigning managers to employees above.</p>
                    </div>
                ) : (
                    <div className="flex gap-16 justify-center">
                        {hierarchy.map((rootUser) => (
                            <OrgChartNode key={rootUser._id} user={rootUser} onSelectUser={onSelectUser} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
