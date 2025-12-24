'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from '@/components/layout/AdminSidebar';
import DashboardOverview from '@/components/features/dashboard/DashboardOverview';
import * as XLSX from 'xlsx';

interface User {
    userId: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
}

interface Employee {
    userId: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    fullName: string;
    email: string;
    mobileNumber: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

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

interface GroupedTasks {
    today: Task[];
    yesterday: Task[];
    others: Record<string, Task[]>;
}

interface Project {
    _id: string;
    title: string;
    category: string;
    createdAt: string;
    updatedAt: string;
}

interface Role {
    _id: string;
    roleName: string;
    createdAt: string;
    updatedAt: string;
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
        case 'Blocked': return 'bg-red-100 text-red-800';
        case 'Pending': return 'bg-gray-100 text-gray-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

// TaskCardAdmin component - Read-only view for admin
function TaskCardAdmin({ task }: { task: Task }) {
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
                        {task.createdBy && (
                            <p className="text-xs text-gray-500 mt-1">
                                By: {task.createdBy.firstName} {task.createdBy.lastName}
                            </p>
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

                        {(task.status === 'Blocked' || task.status === 'Pending') && task.incompleteReason && (
                            <div className="bg-red-50 p-3 rounded-lg mb-4 text-sm text-red-800 border border-red-100">
                                <strong>Reason:</strong> {task.incompleteReason}
                            </div>
                        )}

                        {task.createdBy && (
                            <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-700 border border-gray-100">
                                <strong>Created by:</strong> {task.createdBy.firstName} {task.createdBy.lastName} ({task.createdBy.email})
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

// Hierarchy Node Component for Tree View
function HierarchyNode({ user, level, onSelectUser }: { user: HierarchyUser; level: number; onSelectUser: (userId: string) => void }) {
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

export default function AdminDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activeMenuItem, setActiveMenuItem] = useState('dashboard');
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [employeesLoading, setEmployeesLoading] = useState(false);
    const [employeesError, setEmployeesError] = useState<string | null>(null);
    const [tasks, setTasks] = useState<GroupedTasks | null>(null);
    const [tasksLoading, setTasksLoading] = useState(false);
    const [tasksError, setTasksError] = useState<string | null>(null);

    // Projects state
    const [projects, setProjects] = useState<Project[]>([]);
    const [projectsLoading, setProjectsLoading] = useState(false);
    const [projectsError, setProjectsError] = useState<string | null>(null);

    // Project form state
    const [projectTitle, setProjectTitle] = useState('');
    const [projectCategory, setProjectCategory] = useState('');
    const [projectFormError, setProjectFormError] = useState<string | null>(null);
    const [projectFormSuccess, setProjectFormSuccess] = useState<string | null>(null);
    const [isSubmittingProject, setIsSubmittingProject] = useState(false);

    // Roles state
    const [roles, setRoles] = useState<Role[]>([]);
    const [rolesLoading, setRolesLoading] = useState(false);
    const [rolesError, setRolesError] = useState<string | null>(null);

    // Role form state
    const [roleName, setRoleName] = useState('');
    const [roleFormError, setRoleFormError] = useState<string | null>(null);
    const [roleFormSuccess, setRoleFormSuccess] = useState<string | null>(null);
    const [isSubmittingRole, setIsSubmittingRole] = useState(false);
    const [editingRoleId, setEditingRoleId] = useState<string | null>(null);

    // Hierarchy state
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

    // Fetch employees when the Employees menu item is active
    useEffect(() => {
        const fetchEmployees = async () => {
            if (activeMenuItem !== 'employees') {
                return;
            }

            setEmployeesLoading(true);
            setEmployeesError(null);

            try {
                const response = await fetch('/api/admin/employees');
                const data = await response.json();

                if (data.success) {
                    setEmployees(data.data.employees || []);
                } else {
                    setEmployeesError(data.message || 'Failed to fetch employees');
                }
            } catch (error) {
                console.error('Error fetching employees:', error);
                setEmployeesError('Failed to fetch employees. Please try again.');
            } finally {
                setEmployeesLoading(false);
            }
        };

        fetchEmployees();
    }, [activeMenuItem]);

    // Fetch tasks when the Tasks menu item is active
    useEffect(() => {
        const fetchTasks = async () => {
            if (activeMenuItem !== 'tasks') {
                return;
            }

            setTasksLoading(true);
            setTasksError(null);

            try {
                const response = await fetch('/api/admin/tasks');
                const data = await response.json();

                if (data.success) {
                    setTasks(data.data || { today: [], yesterday: [], others: {} });
                } else {
                    setTasksError(data.message || 'Failed to fetch tasks');
                }
            } catch (error) {
                console.error('Error fetching tasks:', error);
                setTasksError('Failed to fetch tasks. Please try again.');
            } finally {
                setTasksLoading(false);
            }
        };

        fetchTasks();
    }, [activeMenuItem]);

    // Fetch projects when the Projects menu item is active
    useEffect(() => {
        const fetchProjects = async () => {
            if (activeMenuItem !== 'projects') {
                return;
            }

            setProjectsLoading(true);
            setProjectsError(null);

            try {
                const response = await fetch('/api/admin/projects');
                const data = await response.json();

                if (data.success) {
                    setProjects(data.data.projects || []);
                } else {
                    setProjectsError(data.message || 'Failed to fetch projects');
                }
            } catch (error) {
                console.error('Error fetching projects:', error);
                setProjectsError('Failed to fetch projects. Please try again.');
            } finally {
                setProjectsLoading(false);
            }
        };

        fetchProjects();
    }, [activeMenuItem]);

    // Fetch roles when the Roles menu item is active
    useEffect(() => {
        const fetchRoles = async () => {
            if (activeMenuItem !== 'roles') {
                return;
            }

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

        fetchRoles();
    }, [activeMenuItem]);

    // Fetch hierarchy when the Hierarchy menu item is active
    useEffect(() => {
        const fetchHierarchy = async () => {
            if (activeMenuItem !== 'hierarchy') {
                return;
            }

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

        fetchHierarchy();
    }, [activeMenuItem]);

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


    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleMenuClick = (menuItem: string) => {
        // Navigate to assign-tasks page if that menu is clicked
        if (menuItem === 'assign-tasks') {
            router.push('/admin/assign-tasks');
            return;
        }
        setActiveMenuItem(menuItem);
        setIsSidebarOpen(false); // Close sidebar on mobile after clicking
    };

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

    const handleProjectSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Clear previous messages
        setProjectFormError(null);
        setProjectFormSuccess(null);

        // Validate form
        if (!projectTitle.trim()) {
            setProjectFormError('Project title is required');
            return;
        }

        if (!projectCategory) {
            setProjectFormError('Project category is required');
            return;
        }

        setIsSubmittingProject(true);

        try {
            const response = await fetch('/api/admin/projects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: projectTitle.trim(),
                    category: projectCategory,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setProjectFormSuccess('Project created successfully!');
                // Clear form
                setProjectTitle('');
                setProjectCategory('');
                // Refresh projects list
                const refreshResponse = await fetch('/api/admin/projects');
                const refreshData = await refreshResponse.json();
                if (refreshData.success) {
                    setProjects(refreshData.data.projects || []);
                }
            } else {
                setProjectFormError(data.message || 'Failed to create project');
            }
        } catch (error) {
            console.error('Error creating project:', error);
            setProjectFormError('Failed to create project. Please try again.');
        } finally {
            setIsSubmittingProject(false);
        }
    };

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/login');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    // Export to Excel function with enhanced formatting
    const handleExportToExcel = () => {
        if (!tasks) return;

        // Flatten all tasks into a single array
        const allTasks: Task[] = [
            ...tasks.today,
            ...tasks.yesterday,
            ...Object.values(tasks.others).flat()
        ];

        if (allTasks.length === 0) {
            alert('No tasks available to export');
            return;
        }

        // Sort tasks by start date (newest first) to ensure tasks with same date are consecutive
        const sortedTasks = [...allTasks].sort((a, b) => {
            return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
        });

        // Group tasks by date for better organization
        const tasksByDate: { [key: string]: Task[] } = {};
        sortedTasks.forEach(task => {
            const dateKey = new Date(task.startDate).toLocaleDateString('en-GB');
            if (!tasksByDate[dateKey]) {
                tasksByDate[dateKey] = [];
            }
            tasksByDate[dateKey].push(task);
        });

        // Build Excel data with enhanced formatting
        const excelData: any[] = [];
        // Column order: Task Date first, then S.No
        const columnHeaders = ['Task Date', 'S.No', 'Task Title', 'Task Description', 'Category', 'Priority', 'Start Date', 'End Date', 'Status', 'Incomplete Reason', 'Created By'];

        // Add header row
        const headerRow: any = {};
        columnHeaders.forEach(header => {
            headerRow[header] = header;
        });
        excelData.push(headerRow);

        // Add empty row after header for better readability
        const emptyRow: any = {};
        columnHeaders.forEach(header => {
            emptyRow[header] = '';
        });
        excelData.push(emptyRow);

        // Process each date group
        const dateKeys = Object.keys(tasksByDate).sort((a, b) => {
            const dateA = a.split('/').reverse().join('-');
            const dateB = b.split('/').reverse().join('-');
            return dateB.localeCompare(dateA); // Newest first
        });

        dateKeys.forEach((dateKey, groupIndex) => {
            const tasksInGroup = tasksByDate[dateKey];

            tasksInGroup.forEach((task, taskIndex) => {
                const createdBy = task.createdBy
                    ? `${task.createdBy.firstName} ${task.createdBy.lastName} (${task.createdBy.email})`
                    : 'N/A';

                const row: any = {
                    'Task Date': taskIndex === 0 ? dateKey : '', // Show date only for first task in group
                    'S.No': taskIndex + 1, // Date-wise serial number (resets for each date)
                    'Task Title': task.title,
                    'Task Description': task.description,
                    'Category': task.category,
                    'Priority': task.priority,
                    'Start Date': new Date(task.startDate).toLocaleDateString('en-GB'),
                    'End Date': task.endDate ? new Date(task.endDate).toLocaleDateString('en-GB') : 'N/A',
                    'Status': task.status,
                    'Incomplete Reason': task.incompleteReason || 'N/A',
                    'Created By': createdBy
                };
                excelData.push(row);
            });

            // Add empty row between date groups (except after the last group)
            if (groupIndex < dateKeys.length - 1) {
                excelData.push(emptyRow);
            }
        });

        // Create worksheet from the structured data
        const worksheet = XLSX.utils.json_to_sheet(excelData, { skipHeader: true });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'All Tasks');

        // Set column widths for better readability
        const columnWidths = [
            { wch: 12 }, // Task Date
            { wch: 6 },  // S.No
            { wch: 25 }, // Task Title
            { wch: 40 }, // Task Description
            { wch: 15 }, // Category
            { wch: 10 }, // Priority
            { wch: 12 }, // Start Date
            { wch: 12 }, // End Date
            { wch: 12 }, // Status
            { wch: 30 }, // Incomplete Reason
            { wch: 35 }  // Created By
        ];
        worksheet['!cols'] = columnWidths;

        // Generate filename with current date
        const currentDate = new Date().toISOString().split('T')[0];
        const filename = `Admin_All_Tasks_${currentDate}.xlsx`;

        // Download the file
        XLSX.writeFile(workbook, filename);
    };

    // Export Employees to Excel function
    const handleExportEmployeesToExcel = () => {
        if (!employees || employees.length === 0) {
            alert('No employees available to export');
            return;
        }

        // Prepare employee data for Excel
        const excelData: any[] = [];
        const columnHeaders = ['S.No', 'Full Name', 'Email', 'Mobile Number', 'Status', 'Joined Date', 'User ID'];

        // Add header row
        const headerRow: any = {};
        columnHeaders.forEach(header => {
            headerRow[header] = header;
        });
        excelData.push(headerRow);

        // Add empty row after header for better readability
        const emptyRow: any = {};
        columnHeaders.forEach(header => {
            emptyRow[header] = '';
        });
        excelData.push(emptyRow);

        // Add employee data rows
        employees.forEach((employee, index) => {
            const row: any = {
                'S.No': index + 1,
                'Full Name': employee.fullName,
                'Email': employee.email,
                'Mobile Number': employee.mobileNumber,
                'Status': employee.isActive ? 'Active' : 'Inactive',
                'Joined Date': new Date(employee.createdAt).toLocaleDateString('en-GB'),
                'User ID': employee.userId
            };
            excelData.push(row);
        });

        // Create worksheet from the structured data
        const worksheet = XLSX.utils.json_to_sheet(excelData, { skipHeader: true });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Employees');

        // Set column widths for better readability
        const columnWidths = [
            { wch: 6 },  // S.No
            { wch: 30 }, // Full Name
            { wch: 35 }, // Email
            { wch: 15 }, // Mobile Number
            { wch: 10 }, // Status
            { wch: 12 }, // Joined Date
            { wch: 25 }  // User ID
        ];
        worksheet['!cols'] = columnWidths;

        // Generate filename with current date
        const currentDate = new Date().toISOString().split('T')[0];
        const filename = `Admin_All_Employees_${currentDate}.xlsx`;

        // Download the file
        XLSX.writeFile(workbook, filename);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <div className="h-screen bg-gradient-to-br from-green-50 via-white to-teal-50 overflow-hidden">
            {/* Fixed Navbar at Top */}
            <nav className="fixed top-0 left-0 right-0 h-16 bg-white shadow-md z-50">
                <div className="h-full px-4 lg:px-6 flex items-center justify-between">
                    {/* Logo/Brand */}
                    <div className="flex items-center space-x-4">
                        {/* Mobile Menu Toggle */}
                        <button
                            onClick={toggleSidebar}
                            className="lg:hidden text-gray-700 hover:text-green-600 focus:outline-none"
                            aria-label="Toggle sidebar"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        <h1 className="text-xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                            WorkHub Admin
                        </h1>
                    </div>

                    {/* Logout Button */}
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-200 transform hover:scale-105 shadow-md font-semibold text-sm"
                    >
                        Logout
                    </button>
                </div>
            </nav>

            {/* Admin Sidebar Component */}
            <AdminSidebar
                user={user}
                activeMenuItem={activeMenuItem}
                onMenuClick={handleMenuClick}
                onLogout={handleLogout}
                isSidebarOpen={isSidebarOpen}
                onToggleSidebar={toggleSidebar}
            />

            {/* Main Content Area - With top margin for navbar and left margin for sidebar on desktop */}
            <div className="pt-16 lg:ml-64 h-screen flex flex-col">
                {/* Main Content - Scrollable Area */}
                <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
                    {/* Conditional Content Based on Active Menu Item */}
                    {activeMenuItem === 'employees' ? (
                        /* Employees List Section */
                        <div>
                            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                                        Employees Management
                                    </h1>
                                    <p className="text-gray-600 mt-2">
                                        View and manage all registered employees in the system
                                    </p>
                                </div>
                                <button
                                    onClick={handleExportEmployeesToExcel}
                                    disabled={!employees || employees.length === 0}
                                    className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-md"
                                >
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    Export to Excel
                                </button>
                            </div>

                            {/* Loading State */}
                            {employeesLoading && (
                                <div className="flex items-center justify-center py-12">
                                    <div className="text-center">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                                        <p className="mt-4 text-gray-600 font-medium">Loading employees...</p>
                                    </div>
                                </div>
                            )}

                            {/* Error State */}
                            {employeesError && !employeesLoading && (
                                <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
                                    <div className="flex items-center">
                                        <svg className="w-6 h-6 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <p className="text-red-700 font-medium">{employeesError}</p>
                                    </div>
                                </div>
                            )}

                            {/* Employees List */}
                            {!employeesLoading && !employeesError && (
                                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                                    {/* Header */}
                                    <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-4">
                                        <div className="flex items-center justify-between">
                                            <h2 className="text-xl font-bold text-white">
                                                All Employees ({employees.length})
                                            </h2>
                                            <div className="bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                                                <p className="text-white text-sm font-medium">
                                                    Total: {employees.length}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Empty State */}
                                    {employees.length === 0 ? (
                                        <div className="text-center py-12">
                                            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                            </svg>
                                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Employees Found</h3>
                                            <p className="text-gray-600">No employees have registered in the system yet.</p>
                                        </div>
                                    ) : (
                                        /* Employees Table */
                                        <div className="overflow-x-auto">
                                            <table className="w-full">
                                                <thead className="bg-gray-50 border-b border-gray-200">
                                                    <tr>
                                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                            Employee
                                                        </th>
                                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                            Email
                                                        </th>
                                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                            Mobile
                                                        </th>
                                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                            Status
                                                        </th>
                                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                            Joined Date
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {employees.map((employee) => (
                                                        <tr key={employee.userId} className="hover:bg-gray-50 transition-colors">
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="flex items-center">
                                                                    <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-green-400 to-teal-400 rounded-full flex items-center justify-center text-white font-bold">
                                                                        {employee.firstName.charAt(0)}
                                                                        {employee.lastName.charAt(0)}
                                                                    </div>
                                                                    <div className="ml-4">
                                                                        <div className="text-sm font-semibold text-gray-900">
                                                                            {employee.fullName}
                                                                        </div>
                                                                        <div className="text-xs text-gray-500 font-mono">
                                                                            ID: {employee.userId.substring(0, 8)}...
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="text-sm text-gray-900">{employee.email}</div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="text-sm text-gray-900">{employee.mobileNumber}</div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${employee.isActive
                                                                    ? 'bg-green-100 text-green-800'
                                                                    : 'bg-red-100 text-red-800'
                                                                    }`}>
                                                                    {employee.isActive ? 'Active' : 'Inactive'}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                                {new Date(employee.createdAt).toLocaleDateString('en-US', {
                                                                    year: 'numeric',
                                                                    month: 'short',
                                                                    day: 'numeric'
                                                                })}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : activeMenuItem === 'tasks' ? (
                        /* Tasks List Section - Reusing Employee Dashboard Pattern */
                        <div>
                            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                                        All Tasks
                                    </h1>
                                    <p className="text-gray-600 mt-2">
                                        View and manage all tasks in the system
                                    </p>
                                </div>
                                <button
                                    onClick={handleExportToExcel}
                                    disabled={!tasks || (tasks.today.length === 0 && tasks.yesterday.length === 0 && Object.keys(tasks.others).length === 0)}
                                    className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-md"
                                >
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    Export to Excel
                                </button>
                            </div>

                            {/* Loading State */}
                            {tasksLoading && (
                                <div className="flex items-center justify-center py-12">
                                    <div className="text-center">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                                        <p className="mt-4 text-gray-600 font-medium">Loading tasks...</p>
                                    </div>
                                </div>
                            )}

                            {/* Error State */}
                            {tasksError && !tasksLoading && (
                                <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
                                    <div className="flex items-center">
                                        <svg className="w-6 h-6 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <p className="text-red-700 font-medium">{tasksError}</p>
                                    </div>
                                </div>
                            )}

                            {/* Tasks List - Using Employee Dashboard Pattern */}
                            {!tasksLoading && !tasksError && tasks && (
                                <>
                                    {/* Check if there are any tasks */}
                                    {tasks.today.length === 0 && tasks.yesterday.length === 0 && Object.keys(tasks.others).length === 0 ? (
                                        <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
                                            <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                                </svg>
                                            </div>
                                            <h3 className="text-lg font-medium text-gray-900">No tasks found</h3>
                                            <p className="text-gray-500 mt-1">No tasks have been created in the system yet.</p>
                                        </div>
                                    ) : (
                                        <>
                                            {/* Today's Tasks */}
                                            {tasks.today.length > 0 && (
                                                <div className="mb-8">
                                                    <h3 className="text-gray-500 font-semibold text-sm uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                                                        Today
                                                    </h3>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                        {tasks.today.map((task) => (
                                                            <TaskCardAdmin key={task._id} task={task} />
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Yesterday's Tasks */}
                                            {tasks.yesterday.length > 0 && (
                                                <div className="mb-8">
                                                    <h3 className="text-gray-500 font-semibold text-sm uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                                                        Yesterday
                                                    </h3>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                        {tasks.yesterday.map((task) => (
                                                            <TaskCardAdmin key={task._id} task={task} />
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Other Dates */}
                                            {Object.entries(tasks.others)
                                                .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
                                                .map(([date, taskList]) => (
                                                    <div className="mb-8" key={date}>
                                                        <h3 className="text-gray-500 font-semibold text-sm uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                                                            {date}
                                                        </h3>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                            {taskList.map((task) => (
                                                                <TaskCardAdmin key={task._id} task={task} />
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    ) : activeMenuItem === 'projects' ? (
                        /* Projects Management Section */
                        <div>
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                                    Project Management
                                </h1>
                                <p className="text-gray-600 mt-2">
                                    Add new projects and view all existing projects in the system
                                </p>
                            </div>

                            {/* Project Form */}
                            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                                    <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                    Add New Project
                                </h2>

                                <form onSubmit={handleProjectSubmit} className="space-y-6">
                                    {/* Success Message */}
                                    {projectFormSuccess && (
                                        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                                            <div className="flex items-center">
                                                <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                                </svg>
                                                <p className="text-green-700 font-medium">{projectFormSuccess}</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Error Message */}
                                    {projectFormError && (
                                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                                            <div className="flex items-center">
                                                <svg className="w-5 h-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <p className="text-red-700 font-medium">{projectFormError}</p>
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Project Title */}
                                        <div>
                                            <label htmlFor="projectTitle" className="block text-sm font-semibold text-gray-700 mb-2">
                                                Project Title <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                id="projectTitle"
                                                value={projectTitle}
                                                onChange={(e) => setProjectTitle(e.target.value)}
                                                placeholder="Enter project title"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                                                disabled={isSubmittingProject}
                                                maxLength={100}
                                            />
                                        </div>

                                        {/* Project Category */}
                                        <div>
                                            <label htmlFor="projectCategory" className="block text-sm font-semibold text-gray-700 mb-2">
                                                Project Category <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                id="projectCategory"
                                                value={projectCategory}
                                                onChange={(e) => setProjectCategory(e.target.value)}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                                                disabled={isSubmittingProject}
                                            >
                                                <option value="">Select a category</option>
                                                <option value="AI/ML">AI/ML</option>
                                                <option value="Software">Software</option>
                                                <option value="Web">Web</option>
                                                <option value="Mobile">Mobile</option>
                                                <option value="Data Science">Data Science</option>
                                                <option value="DevOps">DevOps</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Submit Button */}
                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={isSubmittingProject}
                                            className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-md"
                                        >
                                            {isSubmittingProject ? (
                                                <>
                                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    Creating...
                                                </>
                                            ) : (
                                                <>
                                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                                    </svg>
                                                    Add Project
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* Projects List */}
                            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                                <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-4">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-xl font-bold text-white">
                                            All Projects ({projects.length})
                                        </h2>
                                        <div className="bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                                            <p className="text-white text-sm font-medium">
                                                Total: {projects.length}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Loading State */}
                                {projectsLoading && (
                                    <div className="flex items-center justify-center py-12">
                                        <div className="text-center">
                                            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                                            <p className="mt-4 text-gray-600 font-medium">Loading projects...</p>
                                        </div>
                                    </div>
                                )}

                                {/* Error State */}
                                {projectsError && !projectsLoading && (
                                    <div className="bg-red-50 border-l-4 border-red-500 p-6 m-6 rounded-lg">
                                        <div className="flex items-center">
                                            <svg className="w-6 h-6 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <p className="text-red-700 font-medium">{projectsError}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Projects Table */}
                                {!projectsLoading && !projectsError && (
                                    <>
                                        {projects.length === 0 ? (
                                            <div className="text-center py-12">
                                                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                                                </svg>
                                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Projects Found</h3>
                                                <p className="text-gray-600">No projects have been created yet. Add your first project above!</p>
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
                                                                Project Title
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                                Category
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                                Created Date
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="bg-white divide-y divide-gray-200">
                                                        {projects.map((project, index) => (
                                                            <tr key={project._id} className="hover:bg-gray-50 transition-colors">
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <div className="text-sm font-medium text-gray-900">
                                                                        {index + 1}
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4">
                                                                    <div className="text-sm font-semibold text-gray-900">
                                                                        {project.title}
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                                        {project.category}
                                                                    </span>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                                    {new Date(project.createdAt).toLocaleDateString('en-US', {
                                                                        year: 'numeric',
                                                                        month: 'short',
                                                                        day: 'numeric'
                                                                    })}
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
                    ) : activeMenuItem === 'roles' ? (
                        /* Roles Management Section */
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
                    ) : activeMenuItem === 'hierarchy' ? (
                        /* Hierarchy Management Section */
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
                                                        {user.firstName} {user.lastName} ({user.email}) - {user.role}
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
                                                        {user.firstName} {user.lastName} ({user.role})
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
                                    <div className="p-6">
                                        {hierarchy.length === 0 ? (
                                            <div className="text-center py-12">
                                                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                </svg>
                                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Hierarchy Defined</h3>
                                                <p className="text-gray-600">Start by assigning managers to employees above.</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {hierarchy.map((user) => (
                                                    <HierarchyNode key={user._id} user={user} level={0} onSelectUser={handleSelectUser} />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        /* Default Dashboard Overview */
                        <DashboardOverview user={user} />
                    )}
                </main>
            </div>
        </div>
    );
}
