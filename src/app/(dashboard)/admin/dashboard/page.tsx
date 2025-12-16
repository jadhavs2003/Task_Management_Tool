'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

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

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleMenuClick = (menuItem: string) => {
        setActiveMenuItem(menuItem);
        setIsSidebarOpen(false); // Close sidebar on mobile after clicking
    };

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/login');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    // Sidebar menu items configuration
    const menuItems = [
        {
            id: 'profile',
            label: 'Profile',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            ),
        },
        {
            id: 'dashboard',
            label: 'Dashboard',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            ),
        },
        {
            id: 'employees',
            label: 'Employees',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            ),
        },
        {
            id: 'tasks',
            label: 'Tasks',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
            ),
        },
        {
            id: 'projects',
            label: 'Projects',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
            ),
        },
        {
            id: 'reports',
            label: 'Reports & Analytics',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            ),
        },
        {
            id: 'notifications',
            label: 'Notifications',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
            ),
        },
    ];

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

            {/* Sidebar - Fixed, positioned below navbar */}
            <aside
                className={`fixed top-16 left-0 bottom-0 z-40 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                    }`}
            >


                {/* Sidebar Navigation - No scrollbar needed */}
                <nav className="flex-1 px-4 py-6 space-y-2">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => handleMenuClick(item.id)}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 ${activeMenuItem === item.id
                                ? 'bg-gradient-to-r from-green-500 to-teal-500 text-white shadow-md'
                                : 'text-gray-700 hover:bg-green-50 hover:text-green-600'
                                }`}
                        >
                            <div className="flex items-center space-x-3">
                                <span className={activeMenuItem === item.id ? 'text-white' : 'text-gray-500'}>
                                    {item.icon}
                                </span>
                                <span className="font-medium">{item.label}</span>
                            </div>
                        </button>
                    ))}

                    {/* Logout Button */}
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-all duration-200 mt-4"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        <span className="font-medium">Logout</span>
                    </button>
                </nav>

                {/* Sidebar Footer - User Info (Fixed at bottom) */}
                <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
                    <div className="flex items-center space-x-3 px-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-teal-400 rounded-full flex items-center justify-center text-white font-bold">
                            {user.firstName.charAt(0)}
                            {user.lastName.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                                {user.firstName} {user.lastName}
                            </p>
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Overlay for mobile */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
                    onClick={toggleSidebar}
                ></div>
            )}

            {/* Main Content Area - With top margin for navbar and left margin for sidebar on desktop */}
            <div className="pt-16 lg:ml-64 h-screen flex flex-col">
                {/* Main Content - Scrollable Area */}
                <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
                    {/* Conditional Content Based on Active Menu Item */}
                    {activeMenuItem === 'employees' ? (
                        /* Employees List Section */
                        <div>
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                                    Employees Management
                                </h1>
                                <p className="text-gray-600 mt-2">
                                    View and manage all registered employees in the system
                                </p>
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
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                                    All Tasks
                                </h1>
                                <p className="text-gray-600 mt-2">
                                    View and manage all tasks in the system
                                </p>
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
                    ) : (
                        /* Default Dashboard Content */
                        <>
                            {/* Welcome Section */}
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                                    Admin Dashboard
                                </h1>
                                <p className="text-gray-600 mt-2">
                                    Welcome back, {user.firstName} {user.lastName}
                                </p>
                            </div>

                            {/* Stats Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600 transform hover:scale-105 transition-all duration-200">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium">Total Users</p>
                                            <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
                                        </div>
                                        <div className="bg-green-100 rounded-full p-3">
                                            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-600 transform hover:scale-105 transition-all duration-200">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium">Active Tasks</p>
                                            <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
                                        </div>
                                        <div className="bg-yellow-100 rounded-full p-3">
                                            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-600 transform hover:scale-105 transition-all duration-200">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium">Completed</p>
                                            <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
                                        </div>
                                        <div className="bg-purple-100 rounded-full p-3">
                                            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="bg-white rounded-xl shadow-lg p-8 mb-12">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <button className="p-6 border-2 border-green-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all duration-200 text-left group">
                                        <div className="bg-green-100 rounded-full p-3 w-fit mb-4 group-hover:bg-green-200 transition-colors">
                                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                            </svg>
                                        </div>
                                        <h3 className="font-semibold text-gray-900">Create Task</h3>
                                        <p className="text-sm text-gray-600 mt-1">Add a new task</p>
                                    </button>

                                    <button className="p-6 border-2 border-blue-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 text-left group">
                                        <div className="bg-blue-100 rounded-full p-3 w-fit mb-4 group-hover:bg-blue-200 transition-colors">
                                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                            </svg>
                                        </div>
                                        <h3 className="font-semibold text-gray-900">Add Employee</h3>
                                        <p className="text-sm text-gray-600 mt-1">Register new employee</p>
                                    </button>

                                    <button className="p-6 border-2 border-purple-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all duration-200 text-left group">
                                        <div className="bg-purple-100 rounded-full p-3 w-fit mb-4 group-hover:bg-purple-200 transition-colors">
                                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                            </svg>
                                        </div>
                                        <h3 className="font-semibold text-gray-900">View Reports</h3>
                                        <p className="text-sm text-gray-600 mt-1">Analytics & insights</p>
                                    </button>

                                    <button className="p-6 border-2 border-orange-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-all duration-200 text-left group">
                                        <div className="bg-orange-100 rounded-full p-3 w-fit mb-4 group-hover:bg-orange-200 transition-colors">
                                            <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        </div>
                                        <h3 className="font-semibold text-gray-900">Settings</h3>
                                        <p className="text-sm text-gray-600 mt-1">Manage preferences</p>
                                    </button>
                                </div>
                            </div>

                            {/* User Info */}
                            <div className="bg-white rounded-xl shadow-lg p-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Account Information</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Name</p>
                                        <p className="text-lg text-gray-900 mt-1">{user.firstName} {user.lastName}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Email</p>
                                        <p className="text-lg text-gray-900 mt-1">{user.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Role</p>
                                        <p className="text-lg">
                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                                {user.role.toUpperCase()}
                                            </span>
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">User ID</p>
                                        <p className="text-lg text-gray-900 mt-1 font-mono">{user.userId}</p>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}
