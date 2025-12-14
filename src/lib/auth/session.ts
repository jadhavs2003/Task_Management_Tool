import { cookies } from 'next/headers';
import { verifyToken } from './jwt';
import { AuthUser } from '@/types';

const COOKIE_NAME = 'auth-token';

/**
 * Get the current user from the session cookie
 * @returns User data or null if not authenticated
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get(COOKIE_NAME)?.value;

        if (!token) {
            return null;
        }

        const payload = verifyToken(token);
        if (!payload) {
            return null;
        }

        return {
            userId: payload.userId,
            email: payload.email,
            role: payload.role,
            firstName: payload.firstName,
            lastName: payload.lastName,
        };
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

/**
 * Check if user is authenticated
 * @returns True if authenticated, false otherwise
 */
export async function isAuthenticated(): Promise<boolean> {
    const user = await getCurrentUser();
    return user !== null;
}

/**
 * Check if user has a specific role
 * @param allowedRoles - Array of allowed roles
 * @returns True if user has one of the allowed roles
 */
export async function hasRole(allowedRoles: string[]): Promise<boolean> {
    const user = await getCurrentUser();
    if (!user) return false;
    return allowedRoles.includes(user.role);
}

/**
 * Require authentication - throws error if not authenticated
 * @returns User data
 * @throws Error if not authenticated
 */
export async function requireAuth(): Promise<AuthUser> {
    const user = await getCurrentUser();
    if (!user) {
        throw new Error('Authentication required');
    }
    return user;
}

/**
 * Require specific role - throws error if user doesn't have the role
 * @param allowedRoles - Array of allowed roles
 * @returns User data
 * @throws Error if not authenticated or doesn't have required role
 */
export async function requireRole(allowedRoles: string[]): Promise<AuthUser> {
    const user = await requireAuth();
    if (!allowedRoles.includes(user.role)) {
        throw new Error('Insufficient permissions');
    }
    return user;
}
