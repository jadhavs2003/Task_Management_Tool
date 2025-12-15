/**
 * Application configuration
 * Centralized environment variables and app settings
 */

// Environment variables with validation
export const env = {
    // Database
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/TASK_MANAGEMENT',

    // JWT
    JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

    // App
    NODE_ENV: process.env.NODE_ENV || 'development',

    // Admin credentials
    ADMIN_EMAIL: 'admin@gmail.com',
    ADMIN_PASSWORD: 'admin@2025',
} as const;

// App constants
export const APP_CONFIG = {
    name: 'WorkHub Task System',
    description: 'Organize Work. Boost Productivity. Achieve More.',
    version: '1.0.0',

    // Cookie settings
    cookie: {
        name: 'auth-token',
        maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
        httpOnly: true,
        sameSite: 'lax' as const,
        path: '/',
    },

    // Route paths
    routes: {
        public: {
            home: '/',
            about: '/about',
            features: '/features',
            contact: '/contact',
            login: '/login',
            register: '/register',
        },
        dashboard: {
            admin: '/admin/dashboard',
            employee: '/employee/dashboard',
        },
        api: {
            auth: {
                login: '/api/auth/login',
                logout: '/api/auth/logout',
                verify: '/api/auth/verify',
                register: '/api/auth/register',
            },
            users: '/api/users',
            tasks: '/api/tasks',
        },
    },

    // Protected routes (for middleware)
    protectedRoutes: {
        admin: ['/admin'],
        employee: ['/employee'],
        authenticated: ['/admin', '/employee'],
    },
} as const;

// Validation helpers
export function validateEnv() {
    const required = ['MONGODB_URI', 'JWT_SECRET'];
    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
        console.warn(`⚠️  Missing environment variables: ${missing.join(', ')}`);
        console.warn('Using default values. Please set these in production!');
    }
}
