import { cookies } from 'next/headers';
import { verifyToken } from './jwt';
import { JWTPayload, UserRole } from '@/types';
import { APP_CONFIG } from '@/config';

/**
 * Get the current authenticated user from cookies
 * @returns User payload or null if not authenticated
 */
export async function getCurrentUser(): Promise<JWTPayload | null> {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get(APP_CONFIG.cookie.name)?.value;

        if (!token) {
            return null;
        }

        return verifyToken(token);
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

/**
 * Check if user is authenticated
 * @returns true if authenticated, false otherwise
 */
export async function isAuthenticated(): Promise<boolean> {
    const user = await getCurrentUser();
    return user !== null;
}

/**
 * Check if user has a specific role
 * @param requiredRole - Role to check against
 * @returns true if user has the role, false otherwise
 */
export async function hasRole(requiredRole: UserRole): Promise<boolean> {
    const user = await getCurrentUser();
    return user?.role === requiredRole;
}

/**
 * Check if user is an admin
 * @returns true if user is admin, false otherwise
 */
export async function isAdmin(): Promise<boolean> {
    return hasRole('admin');
}

/**
 * Check if user is an employee
 * @returns true if user is employee, false otherwise
 */
export async function isEmployee(): Promise<boolean> {
    return hasRole('employee');
}

/**
 * Require authentication - throws if not authenticated
 * @throws Error if user is not authenticated
 * @returns User payload
 */
export async function requireAuth(): Promise<JWTPayload> {
    const user = await getCurrentUser();

    if (!user) {
        throw new Error('Authentication required');
    }

    return user;
}

/**
 * Require specific role - throws if user doesn't have the role
 * @param requiredRole - Role required
 * @throws Error if user doesn't have the required role
 * @returns User payload
 */
export async function requireRole(requiredRole: UserRole): Promise<JWTPayload> {
    const user = await requireAuth();

    if (user.role !== requiredRole) {
        throw new Error(`${requiredRole} role required`);
    }

    return user;
}
