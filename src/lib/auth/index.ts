/**
 * Authentication utilities
 * Export all auth-related functionality from this barrel file
 */

export { generateToken, verifyToken, decodeToken, isTokenExpired } from './jwt';
export {
    getCurrentUser,
    isAuthenticated,
    hasRole,
    isAdmin,
    isEmployee,
    requireAuth,
    requireRole,
} from './session';
