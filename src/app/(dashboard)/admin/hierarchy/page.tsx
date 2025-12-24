'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import HierarchyNode from '@/components/admin/HierarchyNode';
import OrgChart from '@/components/OrgChart';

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
    const [hierarchy, setHierarchy] = useState<HierarchyUser[]>([]);
    const [allUsers, setAllUsers] = useState<HierarchyUser[]>([]);
    const [hierarchyStats, setHierarchyStats] = useState<HierarchyStats | null>(null);
    const [hierarchyLoading, setHierarchyLoading] = useState(false);
    const [hierarchyError, setHierarchyError] = useState<string | null>(null);

    // Hierarchy form state
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [selectedManagerId, setSelectedManagerId] = useState<string>('');
    const [selectedDepartment, setSelectedDepartment] = useState<string>('');
    const [selectedPosition, setSelectedPosition] = useState<string>('');
    const [hierarchyFormError, setHierarchyFormError] = useState<string | null>(null);
    const [hierarchyFormSuccess, setHierarchyFormSuccess] = useState<string | null>(null);
    const [isSubmittingHierarchy, setIsSubmittingHierarchy] = useState(false);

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

    // Fetch hierarchy
    useEffect(() => {
        const fetchHierarchy = async () => {
            setHierarchyLoading(true);
            setHierarchyError(null);

            try {
                const response = await fetch('/api/admin/hierarchy');
                const data = await response.json();

                if (data.success) {
                    setHierarchy(data.data.hierarchy || []);
                    setAllUsers(data.data.allUsers || []);
                    setHierarchyStats(data.data.stats || null);
                } else {
                    setHierarchyError(data.message || 'Failed to fetch hierarchy');
                }
            } catch (error) {
                console.error('Error fetching hierarchy:', error);
                setHierarchyError('Failed to fetch hierarchy. Please try again.');
            } finally {
                setHierarchyLoading(false);
            }
        };

        if (user) {
            fetchHierarchy();
        }
    }, [user]);

    // Hierarchy management functions
    const handleSelectUser = (userId: string) => {
        const user = allUsers.find(u => u._id === userId);
        if (user) {
            setSelectedUserId(userId);
            setSelectedManagerId(user.managerId || '');
            setSelectedDepartment(user.department || '');
            setSelectedPosition(user.position || '');
            setHierarchyFormError(null);
            setHierarchyFormSuccess(null);
        }
    };

    const handleCancelHierarchyEdit = () => {
        setSelectedUserId(null);
        setSelectedManagerId('');
        setSelectedDepartment('');
        setSelectedPosition('');
        setHierarchyFormError(null);
        setHierarchyFormSuccess(null);
    };

    const handleHierarchySubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedUserId) {
            setHierarchyFormError('Please select a user first');
            return;
        }

        setHierarchyFormError(null);
        setHierarchyFormSuccess(null);
        setIsSubmittingHierarchy(true);

        try {
            const response = await fetch('/api/admin/hierarchy', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: selectedUserId,
                    managerId: selectedManagerId || null,
                    department: selectedDepartment,
                    position: selectedPosition,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setHierarchyFormSuccess('Hierarchy updated successfully!');
                handleCancelHierarchyEdit();

                // Refresh hierarchy data
                const refreshResponse = await fetch('/api/admin/hierarchy');
                const refreshData = await refreshResponse.json();
                if (refreshData.success) {
                    setHierarchy(refreshData.data.hierarchy || []);
                    setAllUsers(refreshData.data.allUsers || []);
                    setHierarchyStats(refreshData.data.stats || null);
                }
            } else {
                const errorMsg = data.error
                    ? `${data.message}: ${data.error}`
                    : data.message || 'Failed to update hierarchy';
                setHierarchyFormError(errorMsg);
            }
        } catch (error) {
            console.error('Error updating hierarchy:', error);
            const errorMsg = error instanceof Error
                ? `Failed to update hierarchy: ${error.message}`
                : 'Failed to update hierarchy. Please try again.';
            setHierarchyFormError(errorMsg);
        } finally {
            setIsSubmittingHierarchy(false);
        }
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
            <div className="mb-8">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                    Organizational Hierarchy
                </h1>
                <p className="text-gray-600 mt-2">
                    Manage reporting structure and team organization
                </p>
            </div>

            {/* Statistics Cards */}
            {hierarchyStats && (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-blue-100 text-sm font-medium">Total Users</p>
                                <p className="text-3xl font-bold mt-2">{hierarchyStats.totalUsers}</p>
                            </div>
                            <svg className="w-12 h-12 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-purple-100 text-sm font-medium">Admins</p>
                                <p className="text-3xl font-bold mt-2">{hierarchyStats.admins}</p>
                            </div>
                            <svg className="w-12 h-12 text-purple-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-green-100 text-sm font-medium">Managers</p>
                                <p className="text-3xl font-bold mt-2">{hierarchyStats.managers}</p>
                            </div>
                            <svg className="w-12 h-12 text-green-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-orange-100 text-sm font-medium">Employees</p>
                                <p className="text-3xl font-bold mt-2">{hierarchyStats.employees}</p>
                            </div>
                            <svg className="w-12 h-12 text-orange-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-red-100 text-sm font-medium">Unassigned</p>
                                <p className="text-3xl font-bold mt-2">{hierarchyStats.unassigned}</p>
                            </div>
                            <svg className="w-12 h-12 text-red-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                    </div>
                </div>
            )}

            {/* Assignment Form */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                    <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    {selectedUserId ? 'Update Hierarchy Assignment' : 'Select User to Assign'}
                </h2>

                <form onSubmit={handleHierarchySubmit} className="space-y-6">
                    {/* Success Message */}
                    {hierarchyFormSuccess && (
                        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                                <p className="text-green-700 font-medium">{hierarchyFormSuccess}</p>
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {hierarchyFormError && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="text-red-700 font-medium">{hierarchyFormError}</p>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Select User */}
                        <div>
                            <label htmlFor="selectUser" className="block text-sm font-semibold text-gray-700 mb-2">
                                Select User <span className="text-red-500">*</span>
                            </label>
                            <select
                                id="selectUser"
                                value={selectedUserId || ''}
                                onChange={(e) => handleSelectUser(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                disabled={isSubmittingHierarchy}
                            >
                                <option value="">-- Select a user --</option>
                                {allUsers.filter(u => u.role !== 'admin').map(user => (
                                    <option key={user._id} value={user._id}>
                                        {user.firstName} {user.lastName} ({user.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Assign Manager */}
                        <div>
                            <label htmlFor="assignManager" className="block text-sm font-semibold text-gray-700 mb-2">
                                Assign Manager
                            </label>
                            <select
                                id="assignManager"
                                value={selectedManagerId}
                                onChange={(e) => setSelectedManagerId(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                disabled={isSubmittingHierarchy || !selectedUserId}
                            >
                                <option value="">-- No Manager (Top Level) --</option>
                                {allUsers.filter(u => u._id !== selectedUserId).map(user => (
                                    <option key={user._id} value={user._id}>
                                        {user.firstName} {user.lastName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Department */}
                        <div>
                            <label htmlFor="department" className="block text-sm font-semibold text-gray-700 mb-2">
                                Department
                            </label>
                            <input
                                type="text"
                                id="department"
                                value={selectedDepartment}
                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                placeholder="e.g., Engineering, Sales, HR"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                disabled={isSubmittingHierarchy || !selectedUserId}
                            />
                        </div>

                        {/* Position */}
                        <div>
                            <label htmlFor="position" className="block text-sm font-semibold text-gray-700 mb-2">
                                Position/Title
                            </label>
                            <input
                                type="text"
                                id="position"
                                value={selectedPosition}
                                onChange={(e) => setSelectedPosition(e.target.value)}
                                placeholder="e.g., Senior Developer, Team Lead"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                disabled={isSubmittingHierarchy || !selectedUserId}
                            />
                        </div>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex justify-end gap-3">
                        {selectedUserId && (
                            <button
                                type="button"
                                onClick={handleCancelHierarchyEdit}
                                disabled={isSubmittingHierarchy}
                                className="px-6 py-3 border border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={isSubmittingHierarchy || !selectedUserId}
                            className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-md"
                        >
                            {isSubmittingHierarchy ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                    </svg>
                                    Update Assignment
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* Hierarchy Tree View */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-4">
                    <h2 className="text-xl font-bold text-white">
                        Organization Structure
                    </h2>
                </div>

                {/* Loading State */}
                {hierarchyLoading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                            <p className="mt-4 text-gray-600 font-medium">Loading hierarchy...</p>
                        </div>
                    </div>
                )}

                {/* Error State */}
                {hierarchyError && !hierarchyLoading && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-6 m-6 rounded-lg">
                        <div className="flex items-center">
                            <svg className="w-6 h-6 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-700 font-medium">{hierarchyError}</p>
                        </div>
                    </div>
                )}

                {/* Hierarchy Tree */}
                {!hierarchyLoading && !hierarchyError && (
                    <OrgChart hierarchy={hierarchy} onSelectUser={handleSelectUser} />
                )}
            </div>
        </div>
    );
}