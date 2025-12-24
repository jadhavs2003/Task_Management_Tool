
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

// Hierarchy Node Component for Tree View
export default function HierarchyNode({ user, level, onSelectUser }: { user: HierarchyUser; level: number; onSelectUser: (userId: string) => void }) {
    const [isExpanded, setIsExpanded] = useState(true);

    const getFullName = (u: HierarchyUser) => {
        return `${u.firstName}${u.middleName ? ' ' + u.middleName : ''} ${u.lastName}`;
    };

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case 'admin':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'employee':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div className="relative">
            {/* User Card */}
            <div
                className={`flex items-center gap-4 p-4 bg-white border-2 rounded-lg hover:shadow-md transition-all duration-200 cursor-pointer ${level > 0 ? 'ml-8' : ''}`}
                style={{ marginLeft: level > 0 ? `${level * 32}px` : '0' }}
                onClick={() => onSelectUser(user._id)}
            >
                {/* Connector Line */}
                {level > 0 && (
                    <div className="absolute left-0 top-1/2 w-8 h-0.5 bg-gray-300" style={{ left: `${(level - 1) * 32 + 16}px` }}></div>
                )}

                {/* Expand/Collapse Button */}
                {user.subordinates.length > 0 && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsExpanded(!isExpanded);
                        }}
                        className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-green-100 text-green-600 hover:bg-green-200 transition-colors"
                    >
                        <svg className={`w-4 h-4 transform transition-transform ${isExpanded ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                )}

                {/* User Avatar */}
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-teal-500 flex items-center justify-center text-white font-bold text-lg">
                    {user.firstName[0]}{user.lastName[0]}
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900 truncate">{getFullName(user)}</h3>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${getRoleBadgeColor(user.role)}`}>
                            {user.role}
                        </span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">{user.email}</p>
                    {(user.department || user.position) && (
                        <div className="flex gap-2 mt-1">
                            {user.department && (
                                <span className="text-xs text-gray-500">
                                    📁 {user.department}
                                </span>
                            )}
                            {user.position && (
                                <span className="text-xs text-gray-500">
                                    💼 {user.position}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Subordinates Count */}
                {user.subordinates.length > 0 && (
                    <div className="flex-shrink-0 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                        {user.subordinates.length} {user.subordinates.length === 1 ? 'report' : 'reports'}
                    </div>
                )}
            </div>

            {/* Subordinates */}
            {isExpanded && user.subordinates.length > 0 && (
                <div className="mt-2 space-y-2 relative">
                    {/* Vertical Connector Line */}
                    <div
                        className="absolute top-0 bottom-0 w-0.5 bg-gray-300"
                        style={{ left: `${level * 32 + 24}px` }}
                    ></div>

                    {user.subordinates.map((subordinate) => (
                        <HierarchyNode
                            key={subordinate._id}
                            user={subordinate}
                            level={level + 1}
                            onSelectUser={onSelectUser}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}