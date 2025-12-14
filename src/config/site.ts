/**
 * Site-wide configuration
 */

export const siteConfig = {
    name: 'Task Management',
    description: 'A modern task management application with role-based access control',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',

    // Navigation
    nav: {
        public: [
            { name: 'Home', href: '/' },
            { name: 'Features', href: '/features' },
            { name: 'About', href: '/about' },
            { name: 'Contact', href: '/contact' },
        ],
        admin: [
            { name: 'Dashboard', href: '/admin/dashboard' },
            // Add more admin nav items as features are added
        ],
        employee: [
            { name: 'Dashboard', href: '/employee/dashboard' },
            // Add more employee nav items as features are added
        ],
    },

    // Routes
    routes: {
        public: {
            home: '/',
            login: '/login',
            register: '/register',
            about: '/about',
            features: '/features',
            contact: '/contact',
        },
        admin: {
            dashboard: '/admin/dashboard',
        },
        employee: {
            dashboard: '/employee/dashboard',
        },
    },

    // API endpoints
    api: {
        auth: {
            login: '/api/auth/login',
            logout: '/api/auth/logout',
            register: '/api/auth/register',
            verify: '/api/auth/verify',
        },
        users: {
            base: '/api/users',
            byId: (id: string) => `/api/users/${id}`,
        },
    },
} as const;
