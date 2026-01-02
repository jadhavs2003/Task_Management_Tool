import React, { useState, useEffect } from 'react';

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
    status: 'Pending' | 'In Progress' | 'Completed' | 'Hold';
    projectId: string;
}

interface AssignTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function AssignTaskModal({ isOpen, onClose, onSuccess }: AssignTaskModalProps) {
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
        if (!isOpen) {
            // Reset form when closed
            setMessage(null);
            return;
        }

        const fetchData = async () => {
            setEmployeesLoading(true);
            setProjectsLoading(true);
            try {
                // Fetch Employees
                const empRes = await fetch('/api/admin/assigned-employees');
                const empData = await empRes.json();
                if (empData.success) {
                    setEmployees(empData.data.employees || []);
                }

                // Fetch Projects
                const projRes = await fetch('/api/admin/projects');
                const projData = await projRes.json();
                if (projData.success) {
                    setProjects(projData.data.projects || []);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setEmployeesLoading(false);
                setProjectsLoading(false);
            }
        };

        fetchData();
    }, [isOpen]);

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
                setTimeout(() => {
                    onSuccess();
                    onClose();
                }, 1500);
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

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>

                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="sm:flex sm:items-start">
                            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                                <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                                    Assign Task
                                </h3>
                                <div className="mt-2">
                                    {/* Message Display */}
                                    {message && (
                                        <div className={`mb-4 p-2 rounded text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                            {message.text}
                                        </div>
                                    )}

                                    <form id="assign-task-form" onSubmit={handleSubmit} className="space-y-4">
                                        {/* Employee Selection */}
                                        <div>
                                            <label htmlFor="employeeId" className="block text-sm font-medium text-gray-700">
                                                Select Employee <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                id="employeeId"
                                                name="employeeId"
                                                value={formData.employeeId}
                                                onChange={handleInputChange}
                                                required
                                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                                                disabled={employeesLoading}
                                            >
                                                <option value="">-- Select --</option>
                                                {employees.map((employee) => (
                                                    <option key={employee.userId} value={employee.userId}>
                                                        {employee.fullName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Project Selection */}
                                        <div>
                                            <label htmlFor="projectId" className="block text-sm font-medium text-gray-700">
                                                Project (Optional)
                                            </label>
                                            <select
                                                id="projectId"
                                                name="projectId"
                                                value={formData.projectId}
                                                onChange={handleInputChange}
                                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                                                disabled={projectsLoading}
                                            >
                                                <option value="">-- Select --</option>
                                                {projects.map((project) => (
                                                    <option key={project._id} value={project._id}>
                                                        {project.title}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Task Title */}
                                        <div>
                                            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                                                Title <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="title"
                                                id="title"
                                                value={formData.title}
                                                onChange={handleInputChange}
                                                required
                                                className="mt-1 block w-full sm:text-sm border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                                            />
                                        </div>

                                        {/* Description */}
                                        <div>
                                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                                                Description <span className="text-red-500">*</span>
                                            </label>
                                            <textarea
                                                name="description"
                                                id="description"
                                                rows={3}
                                                value={formData.description}
                                                onChange={handleInputChange}
                                                required
                                                className="mt-1 block w-full sm:text-sm border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                                            />
                                        </div>

                                        {/* Category & Status */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
                                                <select name="category" value={formData.category} onChange={handleInputChange} className="mt-1 block w-full text-base border-gray-300 focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md">
                                                    <option value="Development">Development</option>
                                                    <option value="Bug Fix">Bug Fix</option>
                                                    <option value="Testing">Testing</option>
                                                    <option value="Meeting">Meeting</option>
                                                    <option value="Research">Research</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
                                                <select name="status" value={formData.status} onChange={handleInputChange} className="mt-1 block w-full text-base border-gray-300 focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md">
                                                    <option value="Pending">Pending</option>
                                                    <option value="In Progress">In Progress</option>
                                                    <option value="Completed">Completed</option>
                                                    <option value="Hold">Hold</option>
                                                </select>
                                            </div>
                                        </div>

                                        {/* Priority & Dates */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="priority" className="block text-sm font-medium text-gray-700">Priority</label>
                                                <select name="priority" value={formData.priority} onChange={handleInputChange} className="mt-1 block w-full text-base border-gray-300 focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md">
                                                    <option value="Low">Low</option>
                                                    <option value="Medium">Medium</option>
                                                    <option value="High">High</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date</label>
                                                <input type="date" name="startDate" value={formData.startDate} onChange={handleInputChange} required className="mt-1 block w-full sm:text-sm border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500" />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">End Date</label>
                                                <input type="date" name="endDate" value={formData.endDate} onChange={handleInputChange} min={formData.startDate} className="mt-1 block w-full sm:text-sm border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500" />
                                            </div>
                                        </div>

                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                        >
                            {submitting ? 'Assigning...' : 'Assign'}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
