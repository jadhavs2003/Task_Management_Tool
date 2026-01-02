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

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/login');
        } catch (error) {
            console.error('Logout error:', error);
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
                    {/* Logo/Brand */}
                    <div className="flex items-center space-x-4">
                        {/* Mobile Menu Toggle */}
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

                    {/* Logout Button */}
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
                onLogout={handleLogout}
                isSidebarOpen={isSidebarOpen}
                onToggleSidebar={toggleSidebar}
            />

            {/* Main Content Area - With top margin for navbar and left margin for sidebar on desktop */}
            <div className="pt-16 lg:ml-64 h-screen flex flex-col">
                {/* Main Content - Scrollable Area */}
                <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
                    {children}
                </main>
            </div>
        </div>
    );
}
