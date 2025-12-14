/**
 * Environment variable configuration
 * Centralized access to environment variables with type safety
 */

export const env = {
    // Database
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/TASK_MANAGEMENT',

    // JWT
    JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

    // App
    NODE_ENV: process.env.NODE_ENV || 'development',

    // Admin Credentials (hardcoded)
    ADMIN_EMAIL: 'admin@gmail.com',
    ADMIN_PASSWORD: 'admin@2025',
} as const;

// Validate required environment variables
export function validateEnv() {
    const required = ['MONGODB_URI'];
    const missing = required.filter((key) => !process.env[key as keyof typeof process.env]);

    if (missing.length > 0) {
        console.warn(`⚠️  Missing environment variables: ${missing.join(', ')}`);
        console.warn('Using default values. Please set these in .env.local for production.');
    }
}
