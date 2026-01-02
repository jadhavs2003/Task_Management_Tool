'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface DashboardStats {
    employees: {
        total: number;
        active: number;
        inactive: number;
    };
    tasks: {
        total: number;
        pending: number;
        inProgress: number;
        completed: number;
        hold: number;
        completionRate: number;
    };
    recent: {
        employees: Array<{
            _id: string;
            firstName: string;
            lastName: string;
            email: string;
            createdAt: string;
            isActive: boolean;
        }>;
        tasks: Array<{
            _id: string;
            title: string;
            status: string;
            priority: string;
            startDate: string;
            createdBy?: {
                firstName: string;
                lastName: string;
            };
        }>;
    };
}

interface User {
    userId: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
}

interface DashboardOverviewProps {
    user: User;
}

export default function DashboardOverview({ user }: DashboardOverviewProps) {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await fetch('/api/admin/dashboard/stats');
                const data = await response.json();

                if (data.success) {
                    setStats(data.data);
                } else {
                    setError(data.message || 'Failed to fetch statistics');
                }
            } catch (error) {
                console.error('Error fetching dashboard stats:', error);
                setError('Failed to fetch statistics. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (error || !stats) {
        return (
            <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
                <div className="flex items-center">
                    <svg className="w-6 h-6 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-red-700 font-medium">{error || 'Failed to load dashboard'}</p>
                </div>
            </div>
        );
    }

    return (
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

            {/* Stats Cards - Employee & Task Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {/* employees */}
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600 transform hover:scale-105 transition-all duration-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-medium">Total Employees</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.employees.total}</p>
                            {/* <p className="text-xs text-green-600 mt-1">{stats.employees.active} active</p> */}
                        </div>
                        <div className="bg-green-100 rounded-full p-3">
                            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Total Tasks */}
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-600 transform hover:scale-105 transition-all duration-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-medium">Total Tasks</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.tasks.total}</p>
                            {/* <p className="text-xs text-blue-600 mt-1">{stats.tasks.completionRate}% completed</p> */}
                        </div>
                        <div className="bg-blue-100 rounded-full p-3">
                            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* In Progress Tasks */}
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-600 transform hover:scale-105 transition-all duration-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-medium">In Progress</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.tasks.inProgress}</p>
                            {/* <p className="text-xs text-yellow-600 mt-1">{stats.tasks.pending} pending</p> */}
                        </div>
                        <div className="bg-yellow-100 rounded-full p-3">
                            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Completed Tasks */}
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-600 transform hover:scale-105 transition-all duration-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-medium">Completed</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.tasks.completed}</p>
                        </div>
                        <div className="bg-purple-100 rounded-full p-3">
                            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Pending Tasks */}
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-gray-600 transform hover:scale-105 transition-all duration-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-medium">Pending</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.tasks.pending}</p>
                        </div>
                        <div className="bg-gray-100 rounded-full p-3">
                            <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* On Hold Tasks */}
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-600 transform hover:scale-105 transition-all duration-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-medium">On Hold</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.tasks.hold}</p>
                        </div>
                        <div className="bg-orange-100 rounded-full p-3">
                            <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Activity Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
                {/* Recent Employees */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900">Recent Employees</h2>
                        <Link href="/admin/employees" className="text-sm text-green-600 hover:text-green-700 font-medium">
                            View All →
                        </Link>
                    </div>
                    <div className="space-y-4">
                        {stats.recent.employees.length === 0 ? (
                            <p className="text-gray-500 text-sm text-center py-4">No employees yet</p>
                        ) : (
                            stats.recent.employees.map((employee) => (
                                <div key={employee._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-teal-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                            {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">
                                                {employee.firstName} {employee.lastName}
                                            </p>
                                            <p className="text-xs text-gray-500">{employee.email}</p>
                                        </div>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${employee.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                        }`}>
                                        {employee.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Recent Tasks */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900">Recent Tasks</h2>
                        <Link href="/admin/tasks" className="text-sm text-green-600 hover:text-green-700 font-medium">
                            View All →
                        </Link>
                    </div>
                    <div className="space-y-4">
                        {stats.recent.tasks.length === 0 ? (
                            <p className="text-gray-500 text-sm text-center py-4">No tasks yet</p>
                        ) : (
                            stats.recent.tasks.map((task) => (
                                <div key={task._id} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                    <div className="flex items-start justify-between mb-2">
                                        <h3 className="text-sm font-semibold text-gray-900 flex-1">{task.title}</h3>
                                        <span className={`text-xs px-2 py-1 rounded-full font-medium ml-2 ${task.status === 'Completed' ? 'bg-green-100 text-green-800' :
                                            task.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                                                task.status === 'Hold' ? 'bg-orange-100 text-orange-800' :
                                                    task.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-gray-100 text-gray-800'
                                            }`}>
                                            {task.status}
                                        </span>
                                    </div>
                                    {task.createdBy && (
                                        <p className="text-xs text-gray-500">
                                            By: {task.createdBy.firstName} {task.createdBy.lastName}
                                        </p>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>


        </>
    );
}
