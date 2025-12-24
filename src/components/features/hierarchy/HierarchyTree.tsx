'use client';

import { useState } from 'react';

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

interface HierarchyTreeProps {
    users: HierarchyUser[];
}

interface DepartmentHierarchy {
    department: string;
    managers: ManagerNode[];
    unassignedEmployees: HierarchyUser[];
}

interface ManagerNode {
    manager: HierarchyUser;
    employees: HierarchyUser[];
}

export default function HierarchyTree({ users }: HierarchyTreeProps) {
    const [expandedDepartments, setExpandedDepartments] = useState<Set<string>>(new Set());
    const [expandedManagers, setExpandedManagers] = useState<Set<string>>(new Set());

    // Build hierarchy structure
    const buildHierarchy = (): DepartmentHierarchy[] => {
        const departmentMap = new Map<string, DepartmentHierarchy>();

        // Group users by department
        users.forEach(user => {
            const dept = user.department || 'Unassigned';

            if (!departmentMap.has(dept)) {
                departmentMap.set(dept, {
                    department: dept,
                    managers: [],
                    unassignedEmployees: []
                });
            }

            const deptData = departmentMap.get(dept)!;

            if (user.role === 'manager') {
                // Find employees under this manager
                const employees = users.filter(
                    u => u.role === 'employee' && u.managerId === user.userId
                );
                deptData.managers.push({
                    manager: user,
                    employees: employees
                });
            } else if (user.role === 'employee' && !user.managerId) {
                // Employee without a manager
                deptData.unassignedEmployees.push(user);
            }
        });

        return Array.from(departmentMap.values()).sort((a, b) => {
            if (a.department === 'Unassigned') return 1;
            if (b.department === 'Unassigned') return -1;
            return a.department.localeCompare(b.department);
        });
    };

    const toggleDepartment = (dept: string) => {
        const newExpanded = new Set(expandedDepartments);
        if (newExpanded.has(dept)) {
            newExpanded.delete(dept);
        } else {
            newExpanded.add(dept);
        }
        setExpandedDepartments(newExpanded);
    };

    const toggleManager = (managerId: string) => {
        const newExpanded = new Set(expandedManagers);
        if (newExpanded.has(managerId)) {
            newExpanded.delete(managerId);
        } else {
            newExpanded.add(managerId);
        }
        setExpandedManagers(newExpanded);
    };

    const hierarchy = buildHierarchy();

    if (users.length === 0) {
        return (
            <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">No Hierarchy Data</h3>
                <p className="text-gray-500 mt-1">No users available to display in the hierarchy tree.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-4">
                <h2 className="text-xl font-bold text-white flex items-center">
                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                    </svg>
                    Organization Hierarchy Tree
                </h2>
                <p className="text-green-50 text-sm mt-1">
                    Visual representation of the reporting structure
                </p>
            </div>

            {/* Tree Content */}
            <div className="p-6">
                {hierarchy.map((deptData) => (
                    <div key={deptData.department} className="mb-6 last:mb-0">
                        {/* Department Node */}
                        <div
                            className="flex items-center p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200 cursor-pointer hover:shadow-md transition-all"
                            onClick={() => toggleDepartment(deptData.department)}
                        >
                            <div className="flex-shrink-0 mr-3">
                                {expandedDepartments.has(deptData.department) ? (
                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                ) : (
                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                )}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center">
                                    <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                    <span className="font-bold text-blue-900 text-lg">{deptData.department}</span>
                                </div>
                                <p className="text-sm text-blue-700 mt-1">
                                    {deptData.managers.length} Manager(s), {deptData.managers.reduce((sum, m) => sum + m.employees.length, 0) + deptData.unassignedEmployees.length} Employee(s)
                                </p>
                            </div>
                        </div>

                        {/* Expanded Department Content */}
                        {expandedDepartments.has(deptData.department) && (
                            <div className="ml-8 mt-4 space-y-4">
                                {/* Managers */}
                                {deptData.managers.map((managerNode) => (
                                    <div key={managerNode.manager.userId}>
                                        {/* Manager Node */}
                                        <div
                                            className="flex items-center p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border-2 border-purple-200 cursor-pointer hover:shadow-md transition-all"
                                            onClick={() => toggleManager(managerNode.manager.userId)}
                                        >
                                            <div className="flex-shrink-0 mr-3">
                                                {expandedManagers.has(managerNode.manager.userId) ? (
                                                    <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                                    </svg>
                                                ) : (
                                                    <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                                    </svg>
                                                )}
                                            </div>
                                            <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold mr-3">
                                                {managerNode.manager.firstName.charAt(0)}
                                                {managerNode.manager.lastName.charAt(0)}
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-semibold text-purple-900">
                                                    {managerNode.manager.fullName}
                                                </div>
                                                <div className="text-xs text-purple-700 flex items-center gap-2">
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                                        Manager
                                                    </span>
                                                    <span>{managerNode.manager.email}</span>
                                                </div>
                                            </div>
                                            <div className="text-sm text-purple-700 font-medium">
                                                {managerNode.employees.length} Employee(s)
                                            </div>
                                        </div>

                                        {/* Employees under this Manager */}
                                        {expandedManagers.has(managerNode.manager.userId) && managerNode.employees.length > 0 && (
                                            <div className="ml-8 mt-3 space-y-2">
                                                {managerNode.employees.map((employee) => (
                                                    <div
                                                        key={employee.userId}
                                                        className="flex items-center p-3 bg-gradient-to-r from-green-50 to-teal-50 rounded-lg border border-green-200 hover:shadow-sm transition-all"
                                                    >
                                                        <div className="flex-shrink-0 h-8 w-8 bg-gradient-to-br from-green-400 to-teal-400 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                                                            {employee.firstName.charAt(0)}
                                                            {employee.lastName.charAt(0)}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="font-medium text-gray-900 text-sm">
                                                                {employee.fullName}
                                                            </div>
                                                            <div className="text-xs text-gray-600">
                                                                {employee.email}
                                                            </div>
                                                        </div>
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                            Employee
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* No employees message */}
                                        {expandedManagers.has(managerNode.manager.userId) && managerNode.employees.length === 0 && (
                                            <div className="ml-8 mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200 text-center">
                                                <p className="text-sm text-gray-500 italic">No employees assigned to this manager</p>
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {/* Unassigned Employees */}
                                {deptData.unassignedEmployees.length > 0 && (
                                    <div className="mt-4">
                                        <div className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                            <svg className="w-4 h-4 mr-1 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                            </svg>
                                            Unassigned Employees
                                        </div>
                                        <div className="space-y-2">
                                            {deptData.unassignedEmployees.map((employee) => (
                                                <div
                                                    key={employee.userId}
                                                    className="flex items-center p-3 bg-orange-50 rounded-lg border border-orange-200"
                                                >
                                                    <div className="flex-shrink-0 h-8 w-8 bg-gradient-to-br from-orange-400 to-red-400 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                                                        {employee.firstName.charAt(0)}
                                                        {employee.lastName.charAt(0)}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="font-medium text-gray-900 text-sm">
                                                            {employee.fullName}
                                                        </div>
                                                        <div className="text-xs text-gray-600">
                                                            {employee.email}
                                                        </div>
                                                    </div>
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                                        No Manager
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* No managers message */}
                                {deptData.managers.length === 0 && deptData.unassignedEmployees.length === 0 && (
                                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-center">
                                        <p className="text-sm text-gray-500 italic">No users in this department</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
