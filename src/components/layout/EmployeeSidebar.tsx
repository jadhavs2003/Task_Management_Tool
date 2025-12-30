'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { User } from '@/hooks/useUser';

interface EmployeeSidebarProps {
    user: User | null;
}

const EmployeeSidebar: React.FC<EmployeeSidebarProps> = ({ user }) => {
    const pathname = usePathname();
    const router = useRouter();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isManager, setIsManager] = useState(false);
    const [checkingManager, setCheckingManager] = useState(true);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleMenuClick = (path: string) => {
        router.push(path);
        setIsSidebarOpen(false);
    };

    // Check if user is a manager (has subordinates)
    useEffect(() => {
        const checkIfManager = async () => {
            if (!user) {
                setCheckingManager(false);
                return;
            }

            try {
                const response = await fetch('/api/manager/is-manager');
                const data = await response.json();

                if (data.success && data.data.isManager) {
                    setIsManager(true);
                } else {
                    setIsManager(false);
                }
            } catch (error) {
                console.error('Error checking manager status:', error);
                setIsManager(false);
            } finally {
                setCheckingManager(false);
            }
        };

        checkIfManager();
    }, [user]);

    if (!user) return null;

    const menuItems = [
        {
            id: 'profile',
            label: 'Profile',
            path: '/employee/profile',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            ),
        },
        {
            id: 'dashboard',
            label: 'Dashboard',
            path: '/employee/dashboard',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            ),
        },
        {
            id: 'my-tasks',
            label: 'My Tasks',
            path: '/employee/tasks',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
            ),
        },
        {
            id: 'assigned-tasks',
            label: 'Assigned Tasks',
            path: '/employee/assigned-tasks',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            ),
        },
        // Added Create Task under "My Tasks" concept
        {
            id: 'create-task',
            label: 'Create Task',
            path: '/employee/tasks/create',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
            ),
        },
    ];

    // Add "Assign Tasks" menu item for managers only
    const managerMenuItems = [
        {
            id: 'assign-tasks',
            label: 'Assign Tasks',
            path: '/employee/assign-tasks',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
            ),
        },
    ];

    // Combine menu items - show assign tasks for managers
    const allMenuItems = checkingManager ? menuItems : [...menuItems, ...(isManager ? managerMenuItems : [])];

    const isActive = (path: string) => {
        if (pathname === path) return true;
        // For sub-routes, only if it's a direct sub-route and no other menu item matches more specifically
        if (pathname.startsWith(path + '/')) {
            const remaining = pathname.slice(path.length + 1);
            if (!remaining.includes('/')) {
                // It's a direct sub-route, check if there's a menu item for this exact path
                return !allMenuItems.some(item => item.path === pathname);
            }
        }
        return false;
    };

    return (
        <>
            {/* Mobile Menu Toggle - Re-implemented here to control sidebar */}
            <button
                onClick={toggleSidebar}
                className="lg:hidden fixed top-4 left-4 z-50 text-gray-700 hover:text-green-600 focus:outline-none"
                aria-label="Toggle sidebar"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>

            {/* Sidebar */}
            <aside
                className={`fixed top-16 left-0 bottom-0 z-40 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                    }`}
            >
                {/* Sidebar Navigation */}
                <nav className="h-[calc(100vh-16rem)] px-4 py-6 space-y-2 overflow-y-auto">
                    {allMenuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => handleMenuClick(item.path)}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 ${isActive(item.path)
                                ? 'bg-gradient-to-r from-green-500 to-teal-500 text-white shadow-md'
                                : 'text-gray-700 hover:bg-green-50 hover:text-green-600'
                                }`}
                        >
                            <div className="flex items-center space-x-3">
                                <span className={isActive(item.path) ? 'text-white' : 'text-gray-500'}>
                                    {item.icon}
                                </span>
                                <span className="font-medium">{item.label}</span>
                            </div>
                        </button>
                    ))}
                </nav>

                {/* Sidebar Footer - User Info */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
                    <div className="flex items-center space-x-3 px-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-teal-400 rounded-full flex items-center justify-center text-white font-bold">
                            {user.firstName.charAt(0)}
                            {user.lastName.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                                {user.firstName} {user.lastName}
                            </p>
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Overlay for mobile */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
                    onClick={toggleSidebar}
                ></div>
            )}
        </>
    );
};

export default EmployeeSidebar;
