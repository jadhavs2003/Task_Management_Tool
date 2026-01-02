'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';

interface User {
    userId: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
}

interface HierarchyUser {
    _id: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    role: string;
    managerIds?: string[];
    managerInfos?: Array<{
        _id: string;
        firstName: string;
        middleName?: string;
        lastName: string;
        email: string;
    }>;
    department?: string;
    position?: string;
    isActive: boolean;
    subordinates: HierarchyUser[];
}

// Tree Node Component for Hierarchy Display
function HierarchyTreeNode({
    users,
    level = 0,
    onSelectUser,
    onRemoveManager,
    isSubmitting
}: {
    users: HierarchyUser[];
    level?: number;
    onSelectUser: (userId: string) => void;
    onRemoveManager: (userId: string, managerId: string) => void;
    isSubmitting: boolean;
}) {
    if (users.length === 0) return null;

    const getNodeStyle = (level: number) => {
        const colors = [
            'from-blue-100 to-blue-200 border-blue-400',
            'from-green-100 to-green-200 border-green-400',
            'from-purple-100 to-purple-200 border-purple-400',
            'from-orange-100 to-orange-200 border-orange-400',
            'from-pink-100 to-pink-200 border-pink-400'
        ];
        return colors[level % colors.length];
    };

    return (
        <div className="relative">
            {/* Horizontal connector line for multiple children */}
            {users.length > 1 && (
                <div className="flex justify-center mb-4">
                    <div className="h-0.5 bg-gray-400" style={{ width: `${Math.min(users.length * 200, 800)}px` }}></div>
                </div>
            )}

            <div className={`flex ${users.length > 1 ? 'justify-center' : 'justify-center'} gap-8 flex-wrap`}>
                {users.map((user) => (
                    <div key={user._id} className="flex flex-col items-center">
                        {/* Vertical connector from parent */}
                        <div className="w-0.5 h-8 bg-gray-400"></div>

                        {/* User Node */}
                        <div className={`bg-gradient-to-r ${getNodeStyle(level)} border-2 rounded-lg p-4 min-w-[200px] text-center shadow-md hover:shadow-lg transition-all duration-200`}>
                            <div className="font-bold text-lg text-gray-900">{user.firstName} {user.lastName}</div>
                            <div className="text-sm text-gray-600 mt-1">
                                {user.position || user.role}
                            </div>
                            {user.department && (
                                <div className="text-xs text-gray-500 mt-1">
                                    {user.department}
                                </div>
                            )}
                            <div className="mt-3 flex gap-2 justify-center">
                                <button
                                    onClick={() => onSelectUser(user._id)}
                                    className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 transition-colors"
                                >
                                    Edit
                                </button>
                                {user.managerIds && user.managerIds.length > 0 && (
                                    <button
                                        onClick={() => onRemoveManager(user._id, user.managerIds![0])} // Remove from first manager for simplicity
                                        disabled={isSubmitting}
                                        className="text-xs bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 disabled:opacity-50 transition-colors"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Recursive children */}
                        {user.subordinates && user.subordinates.length > 0 && (
                            <div className="mt-8">
                                <HierarchyTreeNode
                                    users={user.subordinates}
                                    level={level + 1}
                                    onSelectUser={onSelectUser}
                                    onRemoveManager={onRemoveManager}
                                    isSubmitting={isSubmitting}
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

interface HierarchyStats {
    totalUsers: number;
    admins: number;
    managers: number;
    employees: number;
    unassigned: number;
}

// Helper: Recursively find all subordinate IDs to prevent circular assignment
const getSubordinateIds = (userId: string, users: HierarchyUser[]): string[] => {
    const directSubordinates = users.filter(u => {
        const managerIds = u.managerIds || [];
        return managerIds.includes(userId);
    });
    let ids = directSubordinates.map(u => u._id);
    directSubordinates.forEach(sub => {
        ids = [...ids, ...getSubordinateIds(sub._id, users)];
    });
    return ids;
};

export default function AdminHierarchyPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [allUsers, setAllUsers] = useState<HierarchyUser[]>([]);
    const [hierarchyStats, setHierarchyStats] = useState<HierarchyStats | null>(null);
    const [hierarchyLoading, setHierarchyLoading] = useState(false);

    // Form State
    const [selectedUserId, setSelectedUserId] = useState<string>('');
    const [selectedManagerId, setSelectedManagerId] = useState<string>('');
    const [currentManagerIds, setCurrentManagerIds] = useState<string[]>([]);
    const [selectedDepartment, setSelectedDepartment] = useState<string>('');
    const [selectedPosition, setSelectedPosition] = useState<string>('');
    const [formStatus, setFormStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Hierarchy View State
    const [selectedHierarchyManager, setSelectedHierarchyManager] = useState<string>('');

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
            } catch {
                router.push('/login');
            } finally {
                setLoading(false);
            }
        };
        verifyAuth();
    }, [router]);

    const fetchData = async () => {
        setHierarchyLoading(true);
        try {
            const response = await fetch('/api/admin/hierarchy');
            const data = await response.json();
            if (data.success) {
                setAllUsers(data.data.allUsers || []);
                setHierarchyStats(data.data.stats || null);
            }
        } catch (error) {
            console.error('Error fetching hierarchy:', error);
        } finally {
            setHierarchyLoading(false);
        }
    };

    useEffect(() => {
        if (user) fetchData();
    }, [user]);

    // Sync currentManagerIds when selectedUserId or allUsers changes
    useEffect(() => {
        if (selectedUserId) {
            const target = allUsers.find(u => u._id === selectedUserId);
            if (target) {
                setCurrentManagerIds(target.managerIds || []);
            }
        }
    }, [selectedUserId, allUsers]);

    // Filtered list for the "Manager" dropdown
    const availableManagers = useMemo(() => {
        if (!selectedUserId) return allUsers;
        const invalidIds = [selectedUserId, ...getSubordinateIds(selectedUserId, allUsers)];
        return allUsers.filter(u => !invalidIds.includes(u._id));
    }, [selectedUserId, allUsers]);

    // Helper: build a subtree starting from the selected manager using flat user list
    // Rules:
    // 1. Admin: show ONLY their direct team (no nesting under team members)
    // 2. Employee who IS a manager (has subordinates): show full tree recursively
    // 3. Employee who is NOT a manager (no subordinates): show only that person
    const selectedHierarchy = useMemo(() => {
        if (!selectedHierarchyManager) return [];

        const rootUser = allUsers.find(u => u._id === selectedHierarchyManager);
        if (!rootUser) return [];

        // Find direct subordinates
        const directSubs = allUsers.filter(u => (u.managerIds || []).includes(selectedHierarchyManager));

        // Return root user with direct subordinates (subordinates of subordinates are empty)
        // This ensures we only show 1 level deep as requested
        return [{
            ...rootUser,
            subordinates: directSubs.map(sub => ({
                ...sub,
                subordinates: [] // Explicitly no nested children
            }))
        }];
    }, [selectedHierarchyManager, allUsers]);

    const handleUserChange = (userId: string) => {
        const target = allUsers.find(u => u._id === userId);
        const managerIds = target?.managerIds || [];
        setSelectedUserId(userId);
        setSelectedManagerId('');
        setCurrentManagerIds(managerIds);
        setSelectedDepartment(target?.department || '');
        setSelectedPosition(target?.position || '');
        setFormStatus(null);
    };

    const handleAddManager = async () => {
        if (!selectedUserId || !selectedManagerId) return;

        setIsSubmitting(true);
        setFormStatus(null);

        try {
            const response = await fetch('/api/admin/hierarchy', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: selectedUserId,
                    managerId: selectedManagerId,
                    action: 'add',
                }),
            });

            const data = await response.json();
            if (data.success) {
                setFormStatus({ type: 'success', msg: 'Manager added successfully!' });
                await fetchData();
                setSelectedManagerId('');
            } else {
                setFormStatus({ type: 'error', msg: data.message || 'Failed to add manager' });
            }
        } catch {
            setFormStatus({ type: 'error', msg: 'A connection error occurred.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRemoveManager = async (userId: string, managerIdToRemove: string) => {
        setIsSubmitting(true);
        setFormStatus(null);

        try {
            const response = await fetch('/api/admin/hierarchy', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId,
                    managerId: managerIdToRemove,
                    action: 'remove',
                }),
            });

            const data = await response.json();
            if (data.success) {
                setFormStatus({ type: 'success', msg: 'Manager removed successfully!' });
                await fetchData();
            } else {
                setFormStatus({ type: 'error', msg: data.message || 'Failed to remove manager' });
            }
        } catch {
            setFormStatus({ type: 'error', msg: 'A connection error occurred.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdateDetails = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUserId) return;

        setIsSubmitting(true);
        setFormStatus(null);

        try {
            const response = await fetch('/api/admin/hierarchy', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: selectedUserId,
                    department: selectedDepartment,
                    position: selectedPosition,
                }),
            });

            const data = await response.json();
            if (data.success) {
                setFormStatus({ type: 'success', msg: 'Details updated successfully!' });
                fetchData();
            } else {
                setFormStatus({ type: 'error', msg: data.message || 'Update failed' });
            }
        } catch {
            setFormStatus({ type: 'error', msg: 'A connection error occurred.' });
        } finally {
            setIsSubmitting(false);
        }
    };


    // Grouping users by manager for the Flat UI display (users appear under all their managers)
    // Note: managerGroups is computed but not currently used in the UI
    // const managerGroups = useMemo(() => {
    //     const groups: Record<string, HierarchyUser[]> = {};
    //     const unassigned: HierarchyUser[] = [];

    //     allUsers.forEach(u => {
    //         const managerIds = u.managerIds || [];
    //         if (managerIds.length > 0) {
    //             // Add user to each manager's group
    //             managerIds.forEach(managerId => {
    //                 if (!groups[managerId]) groups[managerId] = [];
    //                 groups[managerId].push(u);
    //             });
    //         } else {
    //             unassigned.push(u);
    //         }
    //     });
    //     return { groups, unassigned };
    // }, [allUsers]);

    if (loading) return <div className="p-10 text-center">Verifying Access...</div>;

    return (
        <div className="max-w-6xl mx-auto p-4">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Team Structure</h1>
                <p className="text-gray-500">Define reporting lines and manage team assignments.</p>
            </div>

            {/* Stats */}
            {hierarchyStats && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                    {Object.entries(hierarchyStats).map(([key, value]) => (
                        <div key={key} className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                            <p className="text-xs uppercase text-gray-400 font-bold">{key}</p>
                            <p className="text-2xl font-bold text-green-600">{value}</p>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex flex-col gap-8">
                {/* Assignment Form - Resized to Full Width with Premium Styling */}
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">Manage Assignments</h2>
                            <p className="text-sm text-gray-500">Update member roles, departments, and reporting lines.</p>
                        </div>
                        {formStatus && (
                            <div className={`px-4 py-2 rounded-lg text-sm font-medium animate-fade-in ${formStatus.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                                {formStatus.msg}
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        {/* Left Column: Member Details */}
                        <div className="lg:col-span-5 space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Select Team Member</label>
                                <select
                                    className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    value={selectedUserId}
                                    onChange={(e) => handleUserChange(e.target.value)}
                                >
                                    <option value="">-- Choose Member to Edit --</option>
                                    {allUsers.map(u => (
                                        <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
                                    ))}
                                </select>
                            </div>

                            {selectedUserId && (
                                <form onSubmit={handleUpdateDetails} className="space-y-4 bg-gray-50 p-5 rounded-xl border border-gray-100">
                                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-2">Role Details</h3>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">Department</label>
                                        <input
                                            type="text"
                                            className="w-full p-2 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={selectedDepartment}
                                            onChange={(e) => setSelectedDepartment(e.target.value)}
                                            placeholder="e.g. Engineering"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">Position</label>
                                        <input
                                            type="text"
                                            className="w-full p-2 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={selectedPosition}
                                            onChange={(e) => setSelectedPosition(e.target.value)}
                                            placeholder="e.g. Senior Developer"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full bg-slate-800 text-white py-2.5 rounded-lg font-semibold hover:bg-slate-900 ring-4 ring-transparent hover:ring-slate-100 transition-all disabled:opacity-50 mt-2"
                                    >
                                        {isSubmitting ? 'Saving...' : 'Update Details'}
                                    </button>
                                </form>
                            )}
                        </div>

                        {/* Right Column: Manager Assignment */}
                        <div className="lg:col-span-7">
                            <div className={`h-full ${!selectedUserId ? 'opacity-50 pointer-events-none blur-[1px]' : ''} transition-all`}>
                                <div className="bg-white border border-gray-200 rounded-xl p-6 h-full flex flex-col">
                                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                                        <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                        Reporting Lines
                                    </h3>

                                    <div className="flex-1 mb-6">
                                        <label className="block text-xs font-medium text-gray-500 mb-2">Current Managers</label>
                                        {currentManagerIds.length > 0 ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {currentManagerIds.map(managerId => {
                                                    const manager = allUsers.find(u => u._id === managerId);
                                                    return manager ? (
                                                        <div key={managerId} className="flex items-center justify-between p-3 bg-blue-50/50 rounded-lg border border-blue-100 group hover:border-blue-300 transition-colors">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs">
                                                                    {manager.firstName[0]}{manager.lastName[0]}
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-medium text-gray-900">{manager.firstName} {manager.lastName}</p>
                                                                    <p className="text-[10px] text-gray-500">{manager.role}</p>
                                                                </div>
                                                            </div>
                                                            <button
                                                                onClick={() => handleRemoveManager(selectedUserId, managerId)}
                                                                disabled={isSubmitting}
                                                                className="text-gray-400 hover:text-red-600 transition-colors p-1"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                                            </button>
                                                        </div>
                                                    ) : null;
                                                })}
                                            </div>
                                        ) : (
                                            <div className="text-center py-6 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                                                <p className="text-sm text-gray-400">No managers assigned.</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="pt-4 border-t border-gray-100">
                                        <label className="block text-xs font-medium text-gray-500 mb-2">Add New Reporting Line</label>
                                        <div className="flex gap-3">
                                            <select
                                                className="flex-1 p-2.5 border border-gray-200 rounded-lg bg-white text-sm focus:ring-2 focus:ring-green-500 outline-none"
                                                value={selectedManagerId}
                                                onChange={(e) => setSelectedManagerId(e.target.value)}
                                                disabled={isSubmitting}
                                            >
                                                <option value="">Select Manager to Add...</option>
                                                {availableManagers.map(u => (
                                                    <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
                                                ))}
                                            </select>
                                            <button
                                                onClick={handleAddManager}
                                                disabled={isSubmitting || !selectedManagerId}
                                                className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 shadow-sm hover:shadow transition-all"
                                            >
                                                Add
                                            </button>
                                        </div>
                                        <p className="text-[10px] text-gray-400 mt-2 flex items-center gap-1">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                            To prevent loops, subordinates cannot be selected as managers.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Hierarchy Display - Full Width */}
                <div>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">Team Hierarchy Visualization</h2>
                            <p className="text-sm text-gray-500">Visual representation of team structures.</p>
                        </div>
                        {/* Manager Selection for Hierarchy View */}
                        <div className="min-w-[300px]">
                            <select
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer shadow-sm hover:border-blue-400 transition-all bg-white"
                                value={selectedHierarchyManager}
                                onChange={(e) => setSelectedHierarchyManager(e.target.value)}
                            >
                                <option value="">Select a Manager to View Team...</option>
                                {allUsers
                                    .sort((a, b) => {
                                        const roleOrder = { 'admin': 3, 'manager': 2, 'employee': 1 };
                                        const aOrder = roleOrder[a.role as keyof typeof roleOrder] || 0;
                                        const bOrder = roleOrder[b.role as keyof typeof roleOrder] || 0;
                                        if (aOrder !== bOrder) return bOrder - aOrder;
                                        return a.firstName.localeCompare(b.firstName);
                                    })
                                    .map(u => {
                                        const subordinateCount = allUsers.filter(sub =>
                                            (sub.managerIds || []).includes(u._id)
                                        ).length;
                                        const label = subordinateCount > 0
                                            ? `${u.firstName} ${u.lastName} (${u.role}) - ${subordinateCount} direct reports`
                                            : `${u.firstName} ${u.lastName} (${u.role}) - No team`;
                                        return (
                                            <option key={u._id} value={u._id}>
                                                {label}
                                            </option>
                                        );
                                    })}
                            </select>
                        </div>
                    </div>

                    {hierarchyLoading ? (
                        <div className="flex items-center justify-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto"></div>
                                <p className="mt-4 text-gray-600 font-medium">Loading hierarchy...</p>
                            </div>
                        </div>
                    ) : selectedHierarchyManager ? (
                        /* Tree view for the selected manager only */
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden min-h-[400px]">
                            <div className="md:p-10 p-4">
                                <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                        <p className="text-sm font-medium text-gray-600">
                                            {selectedHierarchy.length > 0 && selectedHierarchy[0]?.subordinates?.length === 0
                                                ? 'Showing selected person only (no team members).'
                                                : 'Showing selected person and their direct team members.'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setSelectedHierarchyManager('')}
                                        className="text-xs font-semibold text-gray-500 hover:text-gray-800 flex items-center gap-1 transition-colors"
                                    >
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                        Clear
                                    </button>
                                </div>
                                <div className="overflow-x-auto pb-4">
                                    {selectedHierarchy.length > 0 ? (
                                        <div className="flex justify-center min-w-max">
                                            <HierarchyTreeNode
                                                users={selectedHierarchy}
                                                onSelectUser={handleUserChange}
                                                onRemoveManager={(userId, managerId) => handleRemoveManager(userId, managerId)}
                                                isSubmitting={isSubmitting}
                                            />
                                        </div>
                                    ) : (
                                        <div className="text-center py-20">
                                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                </svg>
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-900 mb-1">No Direct Reports</h3>
                                            <p className="text-gray-500">This manager currently has no team members assigned.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* No manager selected */
                        <div className="py-24 bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-200 border-dashed text-center">
                            <div className="max-w-md mx-auto">
                                <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Select a Manager</h3>
                                <p className="text-gray-500">
                                    Choose a manager from the dropdown above to visualize their direct team structure.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}