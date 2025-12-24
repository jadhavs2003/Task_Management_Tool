'use client';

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

interface OrganizationalChartProps {
    users: HierarchyUser[];
}

// Helper function to get initials
const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
};

// Helper function to get avatar color based on role
const getAvatarColor = (role: string, index: number) => {
    const colors = [
        'bg-blue-400',
        'bg-red-400',
        'bg-purple-400',
        'bg-pink-400',
        'bg-orange-400',
        'bg-green-400',
        'bg-teal-400',
        'bg-indigo-400',
    ];

    if (role === 'admin') return 'bg-blue-500';
    if (role === 'manager') return colors[index % colors.length];
    return 'bg-gray-400';
};

export default function OrganizationalChart({ users }: OrganizationalChartProps) {
    // Build hierarchy structure by department
    const buildDepartmentHierarchy = () => {
        const departments = new Map<string, {
            managers: Array<{
                manager: HierarchyUser;
                employees: HierarchyUser[];
            }>;
        }>();

        // Group by department
        users.forEach(user => {
            const dept = user.department || 'Unassigned';

            if (!departments.has(dept)) {
                departments.set(dept, { managers: [] });
            }

            const deptData = departments.get(dept)!;

            if (user.role === 'manager') {
                // Find employees under this manager
                const employees = users.filter(
                    u => u.role === 'employee' && u.managerId === user.userId
                );
                deptData.managers.push({
                    manager: user,
                    employees: employees
                });
            }
        });

        return Array.from(departments.entries()).sort((a, b) => {
            if (a[0] === 'Unassigned') return 1;
            if (b[0] === 'Unassigned') return -1;
            return a[0].localeCompare(b[0]);
        });
    };

    const departmentHierarchy = buildDepartmentHierarchy();

    if (users.length === 0) {
        return (
            <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">No Hierarchy Data</h3>
                <p className="text-gray-500 mt-1">No users available to display in the organizational chart.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-4">
                <h2 className="text-xl font-bold text-white flex items-center">
                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Hierarchical Organizational Chart
                </h2>
                <p className="text-green-50 text-sm mt-1">
                    Visual representation of the organizational structure
                </p>
            </div>

            {/* Chart Content */}
            <div className="p-8 overflow-x-auto">
                {departmentHierarchy.map(([departmentName, deptData], deptIndex) => (
                    <div key={departmentName} className="mb-12 last:mb-0">
                        {/* Department Header */}
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg shadow-lg">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                                <span className="font-bold text-lg">{departmentName}</span>
                            </div>
                        </div>

                        {/* Managers Row */}
                        {deptData.managers.length > 0 && (
                            <div className="flex justify-center gap-8 flex-wrap">
                                {deptData.managers.map((managerNode, managerIndex) => (
                                    <div key={managerNode.manager.userId} className="flex flex-col items-center">
                                        {/* Manager Card */}
                                        <div className="relative">
                                            {/* Vertical line from department to manager */}
                                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gray-300"></div>

                                            <div className="bg-gradient-to-br from-purple-100 to-pink-100 border-2 border-purple-300 rounded-lg shadow-md hover:shadow-xl transition-all duration-200 w-56">
                                                {/* Avatar Section */}
                                                <div className="bg-gradient-to-r from-purple-200 to-pink-200 rounded-t-lg p-4 flex justify-center">
                                                    <div className={`w-16 h-16 rounded-full ${getAvatarColor(managerNode.manager.role, managerIndex)} flex items-center justify-center text-white font-bold text-xl shadow-lg`}>
                                                        {getInitials(managerNode.manager.firstName, managerNode.manager.lastName)}
                                                    </div>
                                                </div>

                                                {/* Info Section */}
                                                <div className="p-4 text-center">
                                                    <h3 className="font-bold text-purple-900 text-sm mb-1">
                                                        {managerNode.manager.fullName}
                                                    </h3>
                                                    <p className="text-xs text-purple-700 mb-1">
                                                        {managerNode.manager.role.charAt(0).toUpperCase() + managerNode.manager.role.slice(1)}
                                                    </p>
                                                    <p className="text-xs text-gray-600 truncate" title={managerNode.manager.email}>
                                                        {managerNode.manager.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Employees under this Manager */}
                                        {managerNode.employees.length > 0 && (
                                            <div className="mt-8 relative">
                                                {/* Vertical line from manager to employees */}
                                                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gray-300"></div>

                                                {/* Horizontal line connecting employees */}
                                                {managerNode.employees.length > 1 && (
                                                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-gray-300"
                                                        style={{
                                                            left: '50%',
                                                            right: '50%',
                                                            transform: `translateX(-${(managerNode.employees.length - 1) * 128}px)`,
                                                            width: `${(managerNode.employees.length - 1) * 256}px`
                                                        }}>
                                                    </div>
                                                )}

                                                <div className="flex gap-4 pt-8">
                                                    {managerNode.employees.map((employee, empIndex) => (
                                                        <div key={employee.userId} className="relative">
                                                            {/* Vertical line from horizontal line to employee */}
                                                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gray-300"></div>

                                                            {/* Employee Card */}
                                                            <div className="bg-white border-2 border-gray-300 rounded-lg shadow hover:shadow-lg transition-all duration-200 w-52">
                                                                {/* Avatar Section */}
                                                                <div className="bg-gray-100 rounded-t-lg p-3 flex justify-center">
                                                                    <div className={`w-12 h-12 rounded-full ${getAvatarColor(employee.role, empIndex)} flex items-center justify-center text-white font-bold text-sm shadow`}>
                                                                        {getInitials(employee.firstName, employee.lastName)}
                                                                    </div>
                                                                </div>

                                                                {/* Info Section */}
                                                                <div className="p-3 text-center">
                                                                    <h4 className="font-semibold text-gray-900 text-sm mb-1">
                                                                        {employee.fullName}
                                                                    </h4>
                                                                    <p className="text-xs text-gray-600 mb-1">
                                                                        {employee.role.charAt(0).toUpperCase() + employee.role.slice(1)}
                                                                    </p>
                                                                    <p className="text-xs text-gray-500 truncate" title={employee.email}>
                                                                        {employee.email}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* No employees message */}
                                        {managerNode.employees.length === 0 && (
                                            <div className="mt-8 relative">
                                                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-0.5 h-8 bg-gray-300"></div>
                                                <div className="pt-8">
                                                    <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-4 w-52 text-center">
                                                        <p className="text-xs text-gray-500 italic">No employees assigned</p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* No managers message */}
                        {deptData.managers.length === 0 && (
                            <div className="text-center py-8">
                                <div className="inline-block bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6">
                                    <svg className="w-12 h-12 text-yellow-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                    <p className="text-sm text-yellow-800 font-medium">No managers in this department</p>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
