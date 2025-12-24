'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from '@/components/layout/AdminSidebar';
import DashboardOverview from '@/components/features/dashboard/DashboardOverview';
import OrganizationalChart from '@/components/features/hierarchy/OrganizationalChart';
import HierarchyAssignmentForm from '@/components/features/hierarchy/HierarchyAssignmentForm';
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

interface HierarchyUser {
    userId: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    fullName: string;
    email: string;
    role: string;
    department: string | null;
    managerId: string | null;
    managerName: string | null;
    isActive: boolean;
    createdAt: string;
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

    // Hierarchy state
    const [hierarchyUsers, setHierarchyUsers] = useState<HierarchyUser[]>([]);
    const [hierarchyLoading, setHierarchyLoading] = useState(false);
    const [hierarchyError, setHierarchyError] = useState<string | null>(null);
    const [selectedUser, setSelectedUser] = useState<HierarchyUser | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editFormData, setEditFormData] = useState({
        department: '',
        managerId: '',
        role: ''
    });
    const [editFormError, setEditFormError] = useState<string | null>(null);
    const [editFormSuccess, setEditFormSuccess] = useState<string | null>(null);
    const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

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

    // Fetch hierarchy users when the Hierarchy menu item is active
    useEffect(() => {
        const fetchHierarchyUsers = async () => {
            if (activeMenuItem !== 'hierarchy') {
                return;
            }

            setHierarchyLoading(true);
            setHierarchyError(null);

            try {
                const response = await fetch('/api/admin/hierarchy/available-users');
                const data = await response.json();

                if (data.success) {
                    setHierarchyUsers(data.data.users || []);
                } else {
                    setHierarchyError(data.message || 'Failed to fetch users');
                }
            } catch (error) {
                console.error('Error fetching hierarchy users:', error);
                setHierarchyError('Failed to fetch users. Please try again.');
            } finally {
                setHierarchyLoading(false);
            }
        };

        fetchHierarchyUsers();
    }, [activeMenuItem]);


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

    // Hierarchy handlers
    const handleEditUser = (user: HierarchyUser) => {
        setSelectedUser(user);
        setEditFormData({
            department: user.department || '',
            managerId: user.managerId || '',
            role: user.role
        });
        setEditFormError(null);
        setEditFormSuccess(null);
        setIsEditModalOpen(true);
    };

    const handleCloseEditModal = () => {
        setIsEditModalOpen(false);
        setSelectedUser(null);
        setEditFormData({ department: '', managerId: '', role: '' });
        setEditFormError(null);
        setEditFormSuccess(null);
    };

    const handleEditFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedUser) return;

        setEditFormError(null);
        setEditFormSuccess(null);
        setIsSubmittingEdit(true);

        try {
            const response = await fetch('/api/admin/hierarchy/update', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: selectedUser.userId,
                    department: editFormData.department || null,
                    managerId: editFormData.managerId || null,
                    role: editFormData.role
                }),
            });

            const data = await response.json();

            if (data.success) {
                setEditFormSuccess('Hierarchy updated successfully!');
                // Refresh hierarchy users list
                const refreshResponse = await fetch('/api/admin/hierarchy/available-users');
                const refreshData = await refreshResponse.json();
                if (refreshData.success) {
                    setHierarchyUsers(refreshData.data.users || []);
                }
                // Close modal after a short delay
                setTimeout(() => {
                    handleCloseEditModal();
                }, 1500);
            } else {
                setEditFormError(data.message || 'Failed to update hierarchy');
            }
        } catch (error) {
            console.error('Error updating hierarchy:', error);
            setEditFormError('Failed to update hierarchy. Please try again.');
        } finally {
            setIsSubmittingEdit(false);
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
                    ) : activeMenuItem === 'hierarchy' ? (
                        /* Hierarchy Management Section */
                        <div>
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                                    Hierarchy Management
                                </h1>
                                <p className="text-gray-600 mt-2">
                                    Assign employees to managers and visualize the organizational hierarchy
                                </p>
                            </div>

                            {/* Loading State */}
                            {hierarchyLoading && (
                                <div className="flex items-center justify-center py-12">
                                    <div className="text-center">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                                        <p className="mt-4 text-gray-600 font-medium">Loading users...</p>
                                    </div>
                                </div>
                            )}

                            {/* Error State */}
                            {hierarchyError && !hierarchyLoading && (
                                <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
                                    <div className="flex items-center">
                                        <svg className="w-6 h-6 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <p className="text-red-700 font-medium">{hierarchyError}</p>
                                    </div>
                                </div>
                            )}

                            {/* Hierarchy Content */}
                            {!hierarchyLoading && !hierarchyError && (
                                <div className="space-y-8">
                                    {/* Hierarchy Assignment Form */}
                                    <HierarchyAssignmentForm
                                        users={hierarchyUsers}
                                        onAssignmentComplete={async () => {
                                            // Refresh hierarchy users list
                                            const refreshResponse = await fetch('/api/admin/hierarchy/available-users');
                                            const refreshData = await refreshResponse.json();
                                            if (refreshData.success) {
                                                setHierarchyUsers(refreshData.data.users || []);
                                            }
                                        }}
                                    />

                                    {/* Hierarchical Organizational Chart */}
                                    <OrganizationalChart users={hierarchyUsers} />

                                    {/* Users Table - Keep for individual edits */}
                                    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                                        {/* Header */}
                                        <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-4">
                                            <div className="flex items-center justify-between">
                                                <h2 className="text-xl font-bold text-white">
                                                    All Users ({hierarchyUsers.length})
                                                </h2>
                                                <div className="bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                                                    <p className="text-white text-sm font-medium">
                                                        Total: {hierarchyUsers.length}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Empty State */}
                                        {hierarchyUsers.length === 0 ? (
                                            <div className="text-center py-12">
                                                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                </svg>
                                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Users Found</h3>
                                                <p className="text-gray-600">No users available for hierarchy management.</p>
                                            </div>
                                        ) : (
                                            /* Users Table */
                                            <div className="overflow-x-auto">
                                                <table className="w-full">
                                                    <thead className="bg-gray-50 border-b border-gray-200">
                                                        <tr>
                                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                                User
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                                Role
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                                Department
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                                Manager
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                                Actions
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="bg-white divide-y divide-gray-200">
                                                        {hierarchyUsers.map((user) => (
                                                            <tr key={user.userId} className="hover:bg-gray-50 transition-colors">
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <div className="flex items-center">
                                                                        <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-green-400 to-teal-400 rounded-full flex items-center justify-center text-white font-bold">
                                                                            {user.firstName.charAt(0)}
                                                                            {user.lastName.charAt(0)}
                                                                        </div>
                                                                        <div className="ml-4">
                                                                            <div className="text-sm font-semibold text-gray-900">
                                                                                {user.fullName}
                                                                            </div>
                                                                            <div className="text-xs text-gray-500">
                                                                                {user.email}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${user.role === 'manager'
                                                                        ? 'bg-purple-100 text-purple-800'
                                                                        : 'bg-blue-100 text-blue-800'
                                                                        }`}>
                                                                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                                                                    </span>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <div className="text-sm text-gray-900">
                                                                        {user.department || (
                                                                            <span className="text-gray-400 italic">Not assigned</span>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <div className="text-sm text-gray-900">
                                                                        {user.managerName || (
                                                                            <span className="text-gray-400 italic">No manager</span>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                                    <button
                                                                        onClick={() => handleEditUser(user)}
                                                                        className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                                                                    >
                                                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                        </svg>
                                                                        Edit
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Edit Modal - Keep existing modal for individual edits */}
                            {isEditModalOpen && selectedUser && (
                                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                                    <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                                        {/* Modal Header */}
                                        <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-4 flex items-center justify-between">
                                            <h3 className="text-xl font-bold text-white">
                                                Edit Hierarchy - {selectedUser.fullName}
                                            </h3>
                                            <button
                                                onClick={handleCloseEditModal}
                                                className="text-white hover:text-gray-200 transition-colors"
                                            >
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>

                                        {/* Modal Body */}
                                        <form onSubmit={handleEditFormSubmit} className="p-6 space-y-6">
                                            {/* Success Message */}
                                            {editFormSuccess && (
                                                <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                                                    <div className="flex items-center">
                                                        <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                        <p className="text-green-700 font-medium">{editFormSuccess}</p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Error Message */}
                                            {editFormError && (
                                                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                                                    <div className="flex items-center">
                                                        <svg className="w-5 h-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                        <p className="text-red-700 font-medium">{editFormError}</p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Role Selection */}
                                            <div>
                                                <label htmlFor="editRole" className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Role
                                                </label>
                                                <select
                                                    id="editRole"
                                                    value={editFormData.role}
                                                    onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                                                    disabled={isSubmittingEdit}
                                                >
                                                    <option value="employee">Employee</option>
                                                    <option value="manager">Manager</option>
                                                </select>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    Managers cannot have a manager assigned to them
                                                </p>
                                            </div>

                                            {/* Department Input */}
                                            <div>
                                                <label htmlFor="editDepartment" className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Department / Team
                                                </label>
                                                <input
                                                    type="text"
                                                    id="editDepartment"
                                                    value={editFormData.department}
                                                    onChange={(e) => setEditFormData({ ...editFormData, department: e.target.value })}
                                                    placeholder="e.g., Software, Data Science, Marketing"
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                                                    disabled={isSubmittingEdit}
                                                />
                                                <p className="mt-1 text-xs text-gray-500">
                                                    Leave empty to remove department assignment
                                                </p>
                                            </div>

                                            {/* Manager Selection (only for employees) */}
                                            {editFormData.role === 'employee' && (
                                                <div>
                                                    <label htmlFor="editManager" className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Assign Manager
                                                    </label>
                                                    <select
                                                        id="editManager"
                                                        value={editFormData.managerId}
                                                        onChange={(e) => setEditFormData({ ...editFormData, managerId: e.target.value })}
                                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                                                        disabled={isSubmittingEdit}
                                                    >
                                                        <option value="">No Manager</option>
                                                        {hierarchyUsers
                                                            .filter(u => u.role === 'manager' && u.userId !== selectedUser.userId)
                                                            .map(manager => (
                                                                <option key={manager.userId} value={manager.userId}>
                                                                    {manager.fullName} {manager.department ? `(${manager.department})` : ''}
                                                                </option>
                                                            ))}
                                                    </select>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Manager must be in the same department
                                                    </p>
                                                </div>
                                            )}

                                            {/* Action Buttons */}
                                            <div className="flex items-center justify-end space-x-4 pt-4 border-t">
                                                <button
                                                    type="button"
                                                    onClick={handleCloseEditModal}
                                                    className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                                    disabled={isSubmittingEdit}
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:from-green-700 hover:to-teal-700 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                                    disabled={isSubmittingEdit}
                                                >
                                                    {isSubmittingEdit ? 'Saving...' : 'Save Changes'}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}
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
