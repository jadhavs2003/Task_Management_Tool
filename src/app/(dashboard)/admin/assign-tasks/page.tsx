'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from '@/components/layout/AdminSidebar';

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
}

interface TaskFormData {
    employeeId: string;
    title: string;
    description: string;
    category: 'Development' | 'Bug Fix' | 'Testing' | 'Meeting' | 'Research' | 'Other';
    priority: 'Low' | 'Medium' | 'High';
    startDate: string;
    endDate: string;
    status: 'Pending' | 'In Progress' | 'Completed' | 'Blocked';
}

export default function AssignTasksPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [employeesLoading, setEmployeesLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const [formData, setFormData] = useState<TaskFormData>({
        employeeId: '',
        title: '',
        description: '',
        category: 'Development',
        priority: 'Medium',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        status: 'Pending',
    });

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

    useEffect(() => {
        const fetchEmployees = async () => {
            setEmployeesLoading(true);
            try {
                const response = await fetch('/api/admin/employees');
                const data = await response.json();

                if (data.success) {
                    setEmployees(data.data.employees || []);
                }
            } catch (error) {
                console.error('Error fetching employees:', error);
            } finally {
                setEmployeesLoading(false);
            }
        };

        if (user) {
            fetchEmployees();
        }
    }, [user]);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleMenuClick = (menuItem: string) => {
        setIsSidebarOpen(false);
        router.push(`/admin/dashboard`);
    };

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/login');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (!formData.employeeId) {
            setMessage({ type: 'error', text: 'Please select an employee' });
            return;
        }

        setSubmitting(true);

        try {
            const response = await fetch('/api/admin/assign-task', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (data.success) {
                setMessage({ type: 'success', text: 'Task assigned successfully!' });
                // Reset form
                setFormData({
                    employeeId: '',
                    title: '',
                    description: '',
                    category: 'Development',
                    priority: 'Medium',
                    startDate: new Date().toISOString().split('T')[0],
                    endDate: '',
                    status: 'Pending',
                });
            } else {
                setMessage({ type: 'error', text: data.message || 'Failed to assign task' });
            }
        } catch (error) {
            console.error('Error assigning task:', error);
            setMessage({ type: 'error', text: 'An error occurred. Please try again.' });
        } finally {
            setSubmitting(false);
        }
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
                    <div className="flex items-center space-x-4">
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
                activeMenuItem="assign-tasks"
                onMenuClick={handleMenuClick}
                onLogout={handleLogout}
                isSidebarOpen={isSidebarOpen}
                onToggleSidebar={toggleSidebar}
            />

            {/* Main Content Area */}
            <div className="pt-16 lg:ml-64 h-screen flex flex-col">
                <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
                    <div className="max-w-4xl mx-auto">
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                                Assign Tasks to Employees
                            </h1>
                            <p className="text-gray-600 mt-2">
                                Select an employee and create a task to assign to them
                            </p>
                        </div>

                        {/* Message Display */}
                        {message && (
                            <div className={`mb-6 p-4 rounded-lg border ${message.type === 'success'
                                ? 'bg-green-50 border-green-200 text-green-800'
                                : 'bg-red-50 border-red-200 text-red-800'
                                }`}>
                                <div className="flex items-center">
                                    {message.type === 'success' ? (
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    )}
                                    <p className="font-medium">{message.text}</p>
                                </div>
                            </div>
                        )}

                        {/* Task Assignment Form */}
                        <div className="bg-white rounded-xl shadow-lg p-6 lg:p-8">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Employee Selection */}
                                <div>
                                    <label htmlFor="employeeId" className="block text-sm font-semibold text-gray-700 mb-2">
                                        Select Employee <span className="text-red-500">*</span>
                                    </label>
                                    {employeesLoading ? (
                                        <div className="text-gray-500 text-sm">Loading employees...</div>
                                    ) : (
                                        <select
                                            id="employeeId"
                                            name="employeeId"
                                            value={formData.employeeId}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                                        >
                                            <option value="">-- Select an Employee --</option>
                                            {employees.map((employee) => (
                                                <option key={employee.userId} value={employee.userId}>
                                                    {employee.fullName} ({employee.email})
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                </div>

                                {/* Task Title */}
                                <div>
                                    <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
                                        Task Title <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="title"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        required
                                        maxLength={100}
                                        placeholder="Enter task title"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                                    />
                                </div>

                                {/* Task Description */}
                                <div>
                                    <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                                        Task Description <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        required
                                        rows={4}
                                        placeholder="Enter detailed task description"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all resize-none"
                                    />
                                </div>

                                {/* Category and Priority */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
                                            Category <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            id="category"
                                            name="category"
                                            value={formData.category}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                                        >
                                            <option value="Development">Development</option>
                                            <option value="Bug Fix">Bug Fix</option>
                                            <option value="Testing">Testing</option>
                                            <option value="Meeting">Meeting</option>
                                            <option value="Research">Research</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="priority" className="block text-sm font-semibold text-gray-700 mb-2">
                                            Priority
                                        </label>
                                        <select
                                            id="priority"
                                            name="priority"
                                            value={formData.priority}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                                        >
                                            <option value="Low">Low</option>
                                            <option value="Medium">Medium</option>
                                            <option value="High">High</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Start Date and End Date */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="startDate" className="block text-sm font-semibold text-gray-700 mb-2">
                                            Start Date <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            id="startDate"
                                            name="startDate"
                                            value={formData.startDate}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="endDate" className="block text-sm font-semibold text-gray-700 mb-2">
                                            End Date (Optional)
                                        </label>
                                        <input
                                            type="date"
                                            id="endDate"
                                            name="endDate"
                                            value={formData.endDate}
                                            onChange={handleInputChange}
                                            min={formData.startDate}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Status */}
                                <div>
                                    <label htmlFor="status" className="block text-sm font-semibold text-gray-700 mb-2">
                                        Status
                                    </label>
                                    <select
                                        id="status"
                                        name="status"
                                        value={formData.status}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Blocked">Blocked</option>
                                    </select>
                                </div>

                                {/* Submit Button */}
                                <div className="flex justify-end space-x-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => router.push('/admin/dashboard')}
                                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-semibold"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting || employeesLoading}
                                        className="px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                    >
                                        {submitting ? 'Assigning...' : 'Assign Task'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
