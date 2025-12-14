/**
 * Authentication utilities exports
 */

export {
    generateToken,
    verifyToken,
    decodeToken,
    extractTokenFromHeader,
} from './jwt';

export {
    hashPassword,
    comparePassword,
    validatePasswordStrength,
} from './password';

export {
    getCurrentUser,
    isAuthenticated,
    hasRole,
    requireAuth,
    requireRole,
} from './session';
