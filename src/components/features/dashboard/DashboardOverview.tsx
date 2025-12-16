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
        blocked: number;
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {/* Total Employees */}
                <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600 transform hover:scale-105 transition-all duration-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm font-medium">Total Employees</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.employees.total}</p>
                            <p className="text-xs text-green-600 mt-1">{stats.employees.active} active</p>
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
                            <p className="text-xs text-blue-600 mt-1">{stats.tasks.completionRate}% completed</p>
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
                            <p className="text-xs text-yellow-600 mt-1">{stats.tasks.pending} pending</p>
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
                            <p className="text-xs text-red-600 mt-1">{stats.tasks.blocked} blocked</p>
                        </div>
                        <div className="bg-purple-100 rounded-full p-3">
                            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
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
                        <Link href="#" className="text-sm text-green-600 hover:text-green-700 font-medium">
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
                        <Link href="#" className="text-sm text-green-600 hover:text-green-700 font-medium">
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
                                                    task.status === 'Blocked' ? 'bg-red-100 text-red-800' :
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

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button className="p-6 border-2 border-green-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all duration-200 text-left group">
                        <div className="bg-green-100 rounded-full p-3 w-fit mb-4 group-hover:bg-green-200 transition-colors">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-gray-900">Create Task</h3>
                        <p className="text-sm text-gray-600 mt-1">Add a new task</p>
                    </button>

                    <button className="p-6 border-2 border-blue-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 text-left group">
                        <div className="bg-blue-100 rounded-full p-3 w-fit mb-4 group-hover:bg-blue-200 transition-colors">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-gray-900">Add Employee</h3>
                        <p className="text-sm text-gray-600 mt-1">Register new employee</p>
                    </button>

                    <button className="p-6 border-2 border-purple-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all duration-200 text-left group">
                        <div className="bg-purple-100 rounded-full p-3 w-fit mb-4 group-hover:bg-purple-200 transition-colors">
                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-gray-900">View Reports</h3>
                        <p className="text-sm text-gray-600 mt-1">Analytics & insights</p>
                    </button>

                    <button className="p-6 border-2 border-orange-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-all duration-200 text-left group">
                        <div className="bg-orange-100 rounded-full p-3 w-fit mb-4 group-hover:bg-orange-200 transition-colors">
                            <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-gray-900">Settings</h3>
                        <p className="text-sm text-gray-600 mt-1">Manage preferences</p>
                    </button>
                </div>
            </div>
        </>
    );
}
