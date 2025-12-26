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

interface HierarchyStats {
    totalUsers: number;
    admins: number;
    managers: number;
    employees: number;
    unassigned: number;
}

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

    // Filtered list for the "Manager" dropdown
    const availableManagers = useMemo(() => {
        if (!selectedUserId) return allUsers;
        const invalidIds = [selectedUserId, ...getSubordinateIds(selectedUserId, allUsers)];
        return allUsers.filter(u => !invalidIds.includes(u._id));
    }, [selectedUserId, allUsers]);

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
        } catch (error) {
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
        } catch (error) {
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
        } catch (error) {
            setFormStatus({ type: 'error', msg: 'A connection error occurred.' });
        } finally {
            setIsSubmitting(false);
        }
    };


    // Grouping users by manager for the Flat UI display (users appear under all their managers)
    const managerGroups = useMemo(() => {
        const groups: Record<string, HierarchyUser[]> = {};
        const unassigned: HierarchyUser[] = [];

        allUsers.forEach(u => {
            const managerIds = u.managerIds || [];
            if (managerIds.length > 0) {
                // Add user to each manager's group
                managerIds.forEach(managerId => {
                    if (!groups[managerId]) groups[managerId] = [];
                    groups[managerId].push(u);
                });
            } else {
                unassigned.push(u);
            }
        });
        return { groups, unassigned };
    }, [allUsers]);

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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Assignment Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 sticky top-4">
                        <h2 className="text-lg font-bold mb-4">Edit Assignment</h2>
                        
                        {/* Select User */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Member</label>
                            <select 
                                className="w-full p-2 border rounded-md"
                                value={selectedUserId}
                                onChange={(e) => handleUserChange(e.target.value)}
                            >
                                <option value="">-- Choose User --</option>
                                {allUsers.map(u => (
                                    <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
                                ))}
                            </select>
                        </div>

                        {selectedUserId && (
                            <>
                                {/* Current Managers */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Current Managers</label>
                                    {currentManagerIds.length > 0 ? (
                                        <div className="space-y-2">
                                            {currentManagerIds.map(managerId => {
                                                const manager = allUsers.find(u => u._id === managerId);
                                                return manager ? (
                                                    <div key={managerId} className="flex items-center justify-between p-2 bg-gray-50 rounded border border-gray-200">
                                                        <span className="text-sm text-gray-700">{manager.firstName} {manager.lastName}</span>
                                                        <button
                                                            onClick={() => handleRemoveManager(selectedUserId, managerId)}
                                                            disabled={isSubmitting}
                                                            className="text-xs text-red-600 hover:text-red-800 disabled:opacity-50"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                ) : null;
                                            })}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500 italic">No managers assigned</p>
                                    )}
                                </div>

                                {/* Add New Manager */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Add Manager</label>
                                    <div className="flex gap-2">
                                        <select 
                                            className="flex-1 p-2 border rounded-md bg-gray-50"
                                            value={selectedManagerId}
                                            onChange={(e) => setSelectedManagerId(e.target.value)}
                                            disabled={isSubmitting}
                                        >
                                            <option value="">-- Select Manager --</option>
                                            {availableManagers.map(u => (
                                                <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
                                            ))}
                                        </select>
                                        <button
                                            onClick={handleAddManager}
                                            disabled={isSubmitting || !selectedManagerId}
                                            className="px-4 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
                                        >
                                            Add
                                        </button>
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-1">* Subordinates hidden to prevent circular logic</p>
                                </div>

                                {/* Department and Position */}
                                <form onSubmit={handleUpdateDetails} className="space-y-4 mb-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                                        <input
                                            type="text"
                                            className="w-full p-2 border rounded-md"
                                            value={selectedDepartment}
                                            onChange={(e) => setSelectedDepartment(e.target.value)}
                                            placeholder="Enter department"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                                        <input
                                            type="text"
                                            className="w-full p-2 border rounded-md"
                                            value={selectedPosition}
                                            onChange={(e) => setSelectedPosition(e.target.value)}
                                            placeholder="Enter position"
                                        />
                                    </div>
                                    <button 
                                        type="submit" 
                                        disabled={isSubmitting}
                                        className="w-full bg-blue-600 text-white py-2 rounded-md font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors"
                                    >
                                        {isSubmitting ? 'Saving...' : 'Update Details'}
                                    </button>
                                </form>

                                {/* Status Messages */}
                                {formStatus && (
                                    <div className={`p-3 rounded text-sm ${formStatus.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                        {formStatus.msg}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {/* Flat Hierarchy Display */}
                <div className="lg:col-span-2">
                    <h2 className="text-xl font-bold mb-4">Current Teams</h2>
                    {hierarchyLoading ? (
                        <p>Loading structure...</p>
                    ) : (
                        <div className="space-y-6">
                            {/* Grouped by Manager */}
                            {Object.entries(managerGroups.groups).map(([managerId, members]) => {
                                const manager = allUsers.find(u => u._id === managerId);
                                return (
                                    <div key={managerId} className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                                        <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
                                            <span className="font-bold text-gray-700">Manager: {manager?.firstName} {manager?.lastName}</span>
                                            <span className="text-xs bg-gray-200 px-2 py-1 rounded text-gray-600">{members.length} Reports</span>
                                        </div>
                                        <div className="divide-y divide-gray-100">
                                            {members.map(member => (
                                                <div key={member._id} className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                                                    <div>
                                                        <p className="font-medium text-gray-900">{member.firstName} {member.lastName}</p>
                                                        <p className="text-xs text-gray-500">{member.position || 'No Title'} • {member.department || 'No Dept'}</p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleUserChange(member._id)}
                                                            className="text-xs text-blue-600 hover:underline"
                                                        >
                                                            Update
                                                        </button>
                                                        <button
                                                            onClick={() => handleRemoveManager(member._id, managerId)}
                                                            disabled={isSubmitting}
                                                            className="text-xs text-red-600 hover:text-red-800 disabled:opacity-50"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Unassigned Users */}
                            {managerGroups.unassigned.length > 0 && (
                                <div className="bg-white rounded-lg border border-dashed border-gray-300 p-4">
                                    <h3 className="text-sm font-bold text-gray-400 uppercase mb-3">Top Level / Unassigned</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {managerGroups.unassigned.map(u => (
                                            <div key={u._id} className="p-3 bg-gray-50 rounded border border-gray-100 flex justify-between items-center">
                                                <span className="text-sm font-medium">{u.firstName} {u.lastName}</span>
                                                <button onClick={() => handleUserChange(u._id)} className="text-[10px] bg-white border px-2 py-1 rounded shadow-sm hover:bg-gray-100">Update</button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}