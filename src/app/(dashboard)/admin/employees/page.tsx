'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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

export default function AdminEmployeesPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [employeesLoading, setEmployeesLoading] = useState(false);
    const [employeesError, setEmployeesError] = useState<string | null>(null);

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

    // Fetch employees
    useEffect(() => {
        const fetchEmployees = async () => {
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

        if (user) {
            fetchEmployees();
        }
    }, [user]);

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
    );
}