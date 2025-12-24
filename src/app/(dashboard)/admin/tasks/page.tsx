'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import EmployeeTasksModal from '@/components/admin/EmployeeTasksModal';
import TaskCardAdmin from '@/components/admin/TaskCardAdmin';
import * as XLSX from 'xlsx';

interface User {
    userId: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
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

interface EmployeeTaskSummary {
    employeeId: string;
    employeeName: string;
    employeeEmail: string;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
    blockedTasks: number;
    tasks: Task[];
}

interface GroupedTasks {
    today: Task[];
    yesterday: Task[];
    others: Record<string, Task[]>;
}

export default function AdminTasksPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [tasks, setTasks] = useState<GroupedTasks | null>(null);
    const [employeeSummaries, setEmployeeSummaries] = useState<EmployeeTaskSummary[]>([]);
    const [tasksLoading, setTasksLoading] = useState(false);
    const [tasksError, setTasksError] = useState<string | null>(null);

    // Modal state
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeTaskSummary | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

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

    // Fetch tasks
    useEffect(() => {
        const fetchTasks = async () => {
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

        if (user) {
            fetchTasks();
        }
    }, [user]);

    // Process tasks into employee summaries
    useEffect(() => {
        if (!tasks) return;

        const allTasks: Task[] = [
            ...tasks.today,
            ...tasks.yesterday,
            ...Object.values(tasks.others).flat()
        ];

        // Group tasks by employee
        const employeeMap = new Map<string, Task[]>();

        allTasks.forEach(task => {
            if (task.createdBy) {
                const employeeKey = task.createdBy.email; // Use email as unique key
                if (!employeeMap.has(employeeKey)) {
                    employeeMap.set(employeeKey, []);
                }
                employeeMap.get(employeeKey)!.push(task);
            }
        });

        // Create summaries
        const summaries: EmployeeTaskSummary[] = Array.from(employeeMap.entries()).map(([email, employeeTasks]) => {
            const employee = employeeTasks[0].createdBy!;
            const completedTasks = employeeTasks.filter(t => t.status === 'Completed').length;
            const pendingTasks = employeeTasks.filter(t => t.status === 'Pending').length;
            const inProgressTasks = employeeTasks.filter(t => t.status === 'In Progress').length;
            const blockedTasks = employeeTasks.filter(t => t.status === 'Blocked').length;

            return {
                employeeId: email, // Using email as ID for simplicity
                employeeName: `${employee.firstName} ${employee.lastName}`,
                employeeEmail: employee.email,
                totalTasks: employeeTasks.length,
                completedTasks,
                pendingTasks,
                inProgressTasks,
                blockedTasks,
                tasks: employeeTasks
            };
        });

        // Sort by total tasks (descending)
        summaries.sort((a, b) => b.totalTasks - a.totalTasks);

        setEmployeeSummaries(summaries);
    }, [tasks]);

    // Handle viewing employee tasks
    const handleViewEmployeeTasks = (employee: EmployeeTaskSummary) => {
        setSelectedEmployee(employee);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedEmployee(null);
    };

    // Export to Excel function with employee-wise formatting
    const handleExportToExcel = () => {
        if (employeeSummaries.length === 0) {
            alert('No tasks available to export');
            return;
        }

        // Build Excel data with employee-wise organization
        const excelData: any[] = [];
        const columnHeaders = ['Employee Name', 'Employee Email', 'Task Title', 'Task Description', 'Category', 'Priority', 'Start Date', 'End Date', 'Status', 'Incomplete Reason'];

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

        // Process each employee
        employeeSummaries.forEach((employee, employeeIndex) => {
            // Sort employee tasks by date (newest first)
            const sortedTasks = [...employee.tasks].sort((a, b) =>
                new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
            );

            sortedTasks.forEach((task, taskIndex) => {
                const row: any = {
                    'Employee Name': taskIndex === 0 ? employee.employeeName : '', // Show employee name only for first task
                    'Employee Email': taskIndex === 0 ? employee.employeeEmail : '', // Show email only for first task
                    'Task Title': task.title,
                    'Task Description': task.description,
                    'Category': task.category,
                    'Priority': task.priority,
                    'Start Date': new Date(task.startDate).toLocaleDateString('en-GB'),
                    'End Date': task.endDate ? new Date(task.endDate).toLocaleDateString('en-GB') : 'N/A',
                    'Status': task.status,
                    'Incomplete Reason': task.incompleteReason || 'N/A'
                };
                excelData.push(row);
            });

            // Add empty row between employees (except after the last employee)
            if (employeeIndex < employeeSummaries.length - 1) {
                excelData.push(emptyRow);
            }
        });

        // Create worksheet from the structured data
        const worksheet = XLSX.utils.json_to_sheet(excelData, { skipHeader: true });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Employee Tasks');

        // Set column widths for better readability
        const columnWidths = [
            { wch: 20 }, // Employee Name
            { wch: 30 }, // Employee Email
            { wch: 25 }, // Task Title
            { wch: 40 }, // Task Description
            { wch: 15 }, // Category
            { wch: 10 }, // Priority
            { wch: 12 }, // Start Date
            { wch: 12 }, // End Date
            { wch: 12 }, // Status
            { wch: 30 }  // Incomplete Reason
        ];
        worksheet['!cols'] = columnWidths;

        // Generate filename with current date
        const currentDate = new Date().toISOString().split('T')[0];
        const filename = `Admin_Employee_Tasks_${currentDate}.xlsx`;

        // Download the file
        XLSX.writeFile(workbook, filename);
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
                    disabled={employeeSummaries.length === 0}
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

            {/* Employee Task Summary Table */}
            {!tasksLoading && !tasksError && (
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white">
                                Employee Task Summary ({employeeSummaries.length} employees)
                            </h2>
                            <div className="bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                                <p className="text-white text-sm font-medium">
                                    Total Tasks: {employeeSummaries.reduce((sum, emp) => sum + emp.totalTasks, 0)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    {employeeSummaries.length === 0 ? (
                        <div className="text-center py-12">
                            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No tasks found</h3>
                            <p className="text-gray-600">No tasks have been created in the system yet.</p>
                        </div>
                    ) : (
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
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                            Total Tasks
                                        </th>
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                            Completed
                                        </th>
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                            Pending
                                        </th>
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                            In Progress
                                        </th>
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                            Blocked
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {employeeSummaries.map((employee) => (
                                        <tr key={employee.employeeId} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-green-400 to-teal-400 rounded-full flex items-center justify-center text-white font-bold">
                                                        {employee.employeeName.split(' ').map(n => n[0]).join('')}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-semibold text-gray-900">
                                                            {employee.employeeName}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{employee.employeeEmail}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                                    {employee.totalTasks}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                                    {employee.completedTasks}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                                                    {employee.pendingTasks}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                                    {employee.inProgressTasks}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                                                    {employee.blockedTasks}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <button
                                                    onClick={() => handleViewEmployeeTasks(employee)}
                                                    className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 text-white font-medium rounded-lg hover:shadow-md transform hover:scale-105 transition-all duration-200"
                                                >
                                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                    View Tasks
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Employee Tasks Modal */}
            {selectedEmployee && (
                <EmployeeTasksModal
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
                    employeeName={selectedEmployee.employeeName}
                    employeeEmail={selectedEmployee.employeeEmail}
                    tasks={selectedEmployee.tasks}
                />
            )}
        </div>
    );
}