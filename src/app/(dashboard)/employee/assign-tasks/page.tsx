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

interface Project {
    _id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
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
    projectId: string;
}

export default function EmployeeAssignTasksPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isManager, setIsManager] = useState(false);
    const [checkingManager, setCheckingManager] = useState(true);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [employeesLoading, setEmployeesLoading] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [projectsLoading, setProjectsLoading] = useState(false);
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
        projectId: '',
    });

    useEffect(() => {
        const verifyAuth = async () => {
            try {
                const response = await fetch('/api/auth/verify');
                const data = await response.json();

                if (!data.success || data.user.role !== 'employee') {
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
        const checkIfManager = async () => {
            if (!user) return;

            setCheckingManager(true);
            try {
                const response = await fetch('/api/manager/is-manager');
                const data = await response.json();

                if (data.success && data.data.isManager) {
                    setIsManager(true);
                } else {
                    setIsManager(false);
                    // If not a manager, redirect to dashboard
                    router.push('/employee/dashboard');
                }
            } catch (error) {
                console.error('Error checking manager status:', error);
                setIsManager(false);
                router.push('/employee/dashboard');
            } finally {
                setCheckingManager(false);
            }
        };

        if (user) {
            checkIfManager();
        }
    }, [user, router]);

    useEffect(() => {
        const fetchAssignedEmployees = async () => {
            if (!isManager) return;

            setEmployeesLoading(true);
            try {
                const response = await fetch('/api/admin/assigned-employees');
                const data = await response.json();

                if (data.success) {
                    setEmployees(data.data.employees || []);
                } else {
                    console.error('Error fetching assigned employees:', data.message);
                    setEmployees([]);
                }
            } catch (error) {
                console.error('Error fetching assigned employees:', error);
                setEmployees([]);
            } finally {
                setEmployeesLoading(false);
            }
        };

        if (isManager) {
            fetchAssignedEmployees();
        }
    }, [isManager]);

    useEffect(() => {
        const fetchProjects = async () => {
            if (!isManager) return;

            setProjectsLoading(true);
            try {
                const response = await fetch('/api/admin/projects');
                const data = await response.json();

                if (data.success) {
                    setProjects(data.data.projects || []);
                }
            } catch (error) {
                console.error('Error fetching projects:', error);
            } finally {
                setProjectsLoading(false);
            }
        };

        if (isManager) {
            fetchProjects();
        }
    }, [isManager]);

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
                    projectId: '',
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

    if (loading || checkingManager) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user || !isManager) {
        return null;
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                    Assign Tasks to Employees
                </h1>
                <p className="text-gray-600 mt-2">
                    Select an employee assigned to you and create a task to assign to them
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
                            <div className="text-gray-500 text-sm">Loading assigned employees...</div>
                        ) : employees.length === 0 ? (
                            <div className="text-gray-500 text-sm italic">
                                No employees assigned to you. Please contact admin to assign employees to you in the hierarchy.
                            </div>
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

                    {/* Project Selection */}
                    <div>
                        <label htmlFor="projectId" className="block text-sm font-semibold text-gray-700 mb-2">
                            Project (Optional)
                        </label>
                        {projectsLoading ? (
                            <div className="text-gray-500 text-sm">Loading projects...</div>
                        ) : (
                            <select
                                id="projectId"
                                name="projectId"
                                value={formData.projectId}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                            >
                                <option value="">-- Select a Project (Optional) --</option>
                                {projects.map((project) => (
                                    <option key={project._id} value={project._id}>
                                        {project.title}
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
                            onClick={() => router.push('/employee/dashboard')}
                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-semibold"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting || employeesLoading || projectsLoading}
                            className="px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            {submitting ? 'Assigning...' : 'Assign Task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

