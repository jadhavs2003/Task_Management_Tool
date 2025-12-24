'use client';

import { useState, useEffect } from 'react';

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
}

interface HierarchyAssignmentFormProps {
    users: HierarchyUser[];
    onAssignmentComplete: () => void;
}

export default function HierarchyAssignmentForm({ users, onAssignmentComplete }: HierarchyAssignmentFormProps) {
    const [selectedDepartment, setSelectedDepartment] = useState<string>('');
    const [selectedManager, setSelectedManager] = useState<string>('');
    const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Get unique departments
    const departments = Array.from(
        new Set(
            users
                .filter(u => u.department)
                .map(u => u.department!)
        )
    ).sort();

    // Get managers for selected department
    const availableManagers = users.filter(
        u => u.role === 'manager' && u.department === selectedDepartment
    );

    // Get available employees for selected department and manager
    const availableEmployees = users.filter(u => {
        if (u.role !== 'employee') return false;
        if (!selectedDepartment) return false;

        // Show employees in the same department
        if (u.department !== selectedDepartment) return false;

        // Exclude employees already assigned to the selected manager
        if (selectedManager && u.managerId === selectedManager) return false;

        return true;
    });

    // Reset selections when department changes
    useEffect(() => {
        setSelectedManager('');
        setSelectedEmployees([]);
    }, [selectedDepartment]);

    // Reset employee selection when manager changes
    useEffect(() => {
        setSelectedEmployees([]);
    }, [selectedManager]);

    const handleEmployeeToggle = (employeeId: string) => {
        setSelectedEmployees(prev => {
            if (prev.includes(employeeId)) {
                return prev.filter(id => id !== employeeId);
            } else {
                return [...prev, employeeId];
            }
        });
    };

    const handleSelectAllEmployees = () => {
        if (selectedEmployees.length === availableEmployees.length) {
            setSelectedEmployees([]);
        } else {
            setSelectedEmployees(availableEmployees.map(e => e.userId));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        setError(null);
        setSuccess(null);

        // Validation
        if (!selectedDepartment) {
            setError('Please select a department');
            return;
        }

        if (!selectedManager) {
            setError('Please select a manager');
            return;
        }

        if (selectedEmployees.length === 0) {
            setError('Please select at least one employee');
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch('/api/admin/hierarchy/assign-employees', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    managerId: selectedManager,
                    employeeIds: selectedEmployees,
                    department: selectedDepartment
                }),
            });

            const data = await response.json();

            if (data.success) {
                setSuccess(`Successfully assigned ${data.data.assignedCount} employee(s) to ${data.data.managerName}`);
                // Reset form
                setSelectedDepartment('');
                setSelectedManager('');
                setSelectedEmployees([]);
                // Notify parent to refresh data
                setTimeout(() => {
                    onAssignmentComplete();
                    setSuccess(null);
                }, 2000);
            } else {
                setError(data.message || 'Failed to assign employees');
            }
        } catch (error) {
            console.error('Error assigning employees:', error);
            setError('Failed to assign employees. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                Assign Employees to Manager
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Success Message */}
                {success && (
                    <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                        <div className="flex items-center">
                            <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <p className="text-green-700 font-medium">{success}</p>
                        </div>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                        <div className="flex items-center">
                            <svg className="w-5 h-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-700 font-medium">{error}</p>
                        </div>
                    </div>
                )}

                {/* Department Selection */}
                <div>
                    <label htmlFor="department" className="block text-sm font-semibold text-gray-700 mb-2">
                        Select Department <span className="text-red-500">*</span>
                    </label>
                    <select
                        id="department"
                        value={selectedDepartment}
                        onChange={(e) => setSelectedDepartment(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                        disabled={isSubmitting}
                    >
                        <option value="">-- Select Department --</option>
                        {departments.map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>
                    <p className="mt-1 text-xs text-gray-500">
                        Choose the department for hierarchy assignment
                    </p>
                </div>

                {/* Manager Selection */}
                {selectedDepartment && (
                    <div>
                        <label htmlFor="manager" className="block text-sm font-semibold text-gray-700 mb-2">
                            Assign Manager <span className="text-red-500">*</span>
                        </label>
                        {availableManagers.length === 0 ? (
                            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                <p className="text-sm text-yellow-800">
                                    No managers available in the <strong>{selectedDepartment}</strong> department.
                                </p>
                            </div>
                        ) : (
                            <>
                                <select
                                    id="manager"
                                    value={selectedManager}
                                    onChange={(e) => setSelectedManager(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                                    disabled={isSubmitting}
                                >
                                    <option value="">-- Select Manager --</option>
                                    {availableManagers.map(manager => (
                                        <option key={manager.userId} value={manager.userId}>
                                            {manager.fullName} ({manager.email})
                                        </option>
                                    ))}
                                </select>
                                <p className="mt-1 text-xs text-gray-500">
                                    Only managers from the {selectedDepartment} department are shown
                                </p>
                            </>
                        )}
                    </div>
                )}

                {/* Employee Multi-Select */}
                {selectedDepartment && selectedManager && (
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Assign Employees <span className="text-red-500">*</span>
                            </label>
                            {availableEmployees.length > 0 && (
                                <button
                                    type="button"
                                    onClick={handleSelectAllEmployees}
                                    className="text-sm text-green-600 hover:text-green-700 font-medium"
                                    disabled={isSubmitting}
                                >
                                    {selectedEmployees.length === availableEmployees.length ? 'Deselect All' : 'Select All'}
                                </button>
                            )}
                        </div>

                        {availableEmployees.length === 0 ? (
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <p className="text-sm text-blue-800">
                                    No available employees in the <strong>{selectedDepartment}</strong> department to assign to this manager.
                                </p>
                            </div>
                        ) : (
                            <div className="border border-gray-300 rounded-lg max-h-64 overflow-y-auto">
                                {availableEmployees.map(employee => (
                                    <label
                                        key={employee.userId}
                                        className={`flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-200 last:border-b-0 transition-colors ${selectedEmployees.includes(employee.userId) ? 'bg-green-50' : ''
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedEmployees.includes(employee.userId)}
                                            onChange={() => handleEmployeeToggle(employee.userId)}
                                            className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                            disabled={isSubmitting}
                                        />
                                        <div className="ml-3 flex-1">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-8 w-8 bg-gradient-to-br from-green-400 to-teal-400 rounded-full flex items-center justify-center text-white font-bold text-xs mr-2">
                                                    {employee.firstName.charAt(0)}
                                                    {employee.lastName.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {employee.fullName}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {employee.email}
                                                        {employee.managerName && (
                                                            <span className="ml-2 text-orange-600">
                                                                (Currently under: {employee.managerName})
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        )}
                        <p className="mt-1 text-xs text-gray-500">
                            Select one or more employees to assign to the selected manager
                        </p>
                        {selectedEmployees.length > 0 && (
                            <p className="mt-2 text-sm font-medium text-green-600">
                                {selectedEmployees.length} employee(s) selected
                            </p>
                        )}
                    </div>
                )}

                {/* Submit Button */}
                {selectedDepartment && selectedManager && availableEmployees.length > 0 && (
                    <div className="flex justify-end pt-4 border-t">
                        <button
                            type="submit"
                            disabled={isSubmitting || selectedEmployees.length === 0}
                            className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-md"
                        >
                            {isSubmitting ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Assigning...
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                    </svg>
                                    Assign Employees
                                </>
                            )}
                        </button>
                    </div>
                )}
            </form>
        </div>
    );
}
