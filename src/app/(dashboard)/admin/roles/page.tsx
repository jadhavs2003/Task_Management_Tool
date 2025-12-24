'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
    userId: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
}

interface Role {
    _id: string;
    roleName: string;
    createdAt: string;
    updatedAt: string;
}

export default function AdminRolesPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [roles, setRoles] = useState<Role[]>([]);
    const [rolesLoading, setRolesLoading] = useState(false);
    const [rolesError, setRolesError] = useState<string | null>(null);

    // Role form state
    const [roleName, setRoleName] = useState('');
    const [roleFormError, setRoleFormError] = useState<string | null>(null);
    const [roleFormSuccess, setRoleFormSuccess] = useState<string | null>(null);
    const [isSubmittingRole, setIsSubmittingRole] = useState(false);
    const [editingRoleId, setEditingRoleId] = useState<string | null>(null);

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

    // Fetch roles
    useEffect(() => {
        const fetchRoles = async () => {
            setRolesLoading(true);
            setRolesError(null);

            try {
                const response = await fetch('/api/admin/roles');
                const data = await response.json();

                if (data.success) {
                    setRoles(data.data.roles || []);
                } else {
                    setRolesError(data.message || 'Failed to fetch roles');
                }
            } catch (error) {
                console.error('Error fetching roles:', error);
                setRolesError('Failed to fetch roles. Please try again.');
            } finally {
                setRolesLoading(false);
            }
        };

        if (user) {
            fetchRoles();
        }
    }, [user]);

    // Role management functions
    const handleEditRole = (role: Role) => {
        setEditingRoleId(role._id);
        setRoleName(role.roleName);
        setRoleFormError(null);
        setRoleFormSuccess(null);
        // Scroll to form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingRoleId(null);
        setRoleName('');
        setRoleFormError(null);
        setRoleFormSuccess(null);
    };

    const handleRoleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Clear previous messages
        setRoleFormError(null);
        setRoleFormSuccess(null);

        // Validate form
        if (!roleName.trim()) {
            setRoleFormError('Role name is required');
            return;
        }

        setIsSubmittingRole(true);

        try {
            const url = '/api/admin/roles';
            const method = editingRoleId ? 'PUT' : 'POST';
            const body = editingRoleId
                ? {
                    roleId: editingRoleId,
                    roleName: roleName.trim()
                }
                : {
                    roleName: roleName.trim()
                };

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            });

            const data = await response.json();

            if (data.success) {
                setRoleFormSuccess(editingRoleId ? 'Role updated successfully!' : 'Role created successfully!');
                // Clear form
                handleCancelEdit();
                // Refresh roles list
                const refreshResponse = await fetch('/api/admin/roles');
                const refreshData = await refreshResponse.json();
                if (refreshData.success) {
                    setRoles(refreshData.data.roles || []);
                }
            } else {
                const errorMsg = data.error
                    ? `${data.message}: ${data.error}`
                    : data.message || `Failed to ${editingRoleId ? 'update' : 'create'} role`;
                setRoleFormError(errorMsg);
                console.error('Role operation failed:', data);
            }
        } catch (error) {
            console.error('Error submitting role:', error);
            const errorMsg = error instanceof Error
                ? `Failed to ${editingRoleId ? 'update' : 'create'} role: ${error.message}`
                : `Failed to ${editingRoleId ? 'update' : 'create'} role. Please try again.`;
            setRoleFormError(errorMsg);
        } finally {
            setIsSubmittingRole(false);
        }
    };

    const handleDeleteRole = async (roleId: string) => {
        if (!confirm('Are you sure you want to delete this role? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(`/api/admin/roles?roleId=${roleId}`, {
                method: 'DELETE',
            });

            const data = await response.json();

            if (data.success) {
                // Refresh roles list
                const refreshResponse = await fetch('/api/admin/roles');
                const refreshData = await refreshResponse.json();
                if (refreshData.success) {
                    setRoles(refreshData.data.roles || []);
                }
                setRoleFormSuccess('Role deleted successfully!');
                setTimeout(() => setRoleFormSuccess(null), 3000);
            } else {
                setRoleFormError(data.message || 'Failed to delete role');
                setTimeout(() => setRoleFormError(null), 3000);
            }
        } catch (error) {
            console.error('Error deleting role:', error);
            setRoleFormError('Failed to delete role. Please try again.');
            setTimeout(() => setRoleFormError(null), 3000);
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
                    Role Management
                </h1>
                <p className="text-gray-600 mt-2">
                    Create and manage user roles
                </p>
            </div>

            {/* Role Form */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                    <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    {editingRoleId ? 'Edit Role' : 'Add New Role'}
                </h2>

                <form onSubmit={handleRoleSubmit} className="space-y-6">
                    {/* Success Message */}
                    {roleFormSuccess && (
                        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                                <p className="text-green-700 font-medium">{roleFormSuccess}</p>
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {roleFormError && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="text-red-700 font-medium">{roleFormError}</p>
                            </div>
                        </div>
                    )}

                    {/* Role Name */}
                    <div>
                        <label htmlFor="roleName" className="block text-sm font-semibold text-gray-700 mb-2">
                            Role Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="roleName"
                            value={roleName}
                            onChange={(e) => setRoleName(e.target.value)}
                            placeholder="Enter role name"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                            disabled={isSubmittingRole}
                            maxLength={50}
                        />
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex justify-end gap-3">
                        {editingRoleId && (
                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                disabled={isSubmittingRole}
                                className="px-6 py-3 border border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={isSubmittingRole}
                            className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-md"
                        >
                            {isSubmittingRole ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    {editingRoleId ? 'Updating...' : 'Creating...'}
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                    {editingRoleId ? 'Update Role' : 'Add Role'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* Roles List */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white">
                            All Roles ({roles.length})
                        </h2>
                        <div className="bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                            <p className="text-white text-sm font-medium">
                                Total: {roles.length}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Loading State */}
                {rolesLoading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                            <p className="mt-4 text-gray-600 font-medium">Loading roles...</p>
                        </div>
                    </div>
                )}

                {/* Error State */}
                {rolesError && !rolesLoading && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-6 m-6 rounded-lg">
                        <div className="flex items-center">
                            <svg className="w-6 h-6 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-700 font-medium">{rolesError}</p>
                        </div>
                    </div>
                )}

                {/* Roles Table */}
                {!rolesLoading && !rolesError && (
                    <>
                        {roles.length === 0 ? (
                            <div className="text-center py-12">
                                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Roles Found</h3>
                                <p className="text-gray-600">No roles have been created yet. Add your first role above!</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 border-b border-gray-200">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                S.No
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                Role Name
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {roles.map((role, index) => (
                                            <tr key={role._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {index + 1}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-semibold text-gray-900">
                                                        {role.roleName}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleEditRole(role)}
                                                            className="text-blue-600 hover:text-blue-900 transition-colors"
                                                            title="Edit role"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteRole(role._id)}
                                                            className="text-red-600 hover:text-red-900 transition-colors"
                                                            title="Delete role"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}