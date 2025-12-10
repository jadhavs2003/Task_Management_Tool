import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, JWTPayload } from '../lib/jwt';

export interface AuthRequest extends NextRequest {
    user?: JWTPayload;
}

/**
 * Middleware to verify JWT token and authenticate user
 */
export async function authMiddleware(
    request: NextRequest
): Promise<{ authenticated: boolean; user: JWTPayload | null; error?: string }> {
    try {
        // Get token from cookies
        const token = request.cookies.get('token')?.value;

        if (!token) {
            return {
                authenticated: false,
                user: null,
                error: 'No authentication token found',
            };
        }

        // Verify token
        const decoded = verifyToken(token);

        if (!decoded) {
            return {
                authenticated: false,
                user: null,
                error: 'Invalid or expired token',
            };
        }

        return {
            authenticated: true,
            user: decoded,
        };
    } catch (error) {
        console.error('Auth middleware error:', error);
        return {
            authenticated: false,
            user: null,
            error: 'Authentication failed',
        };
    }
}

/**
 * Middleware to check if user has required role
 */
export function requireRole(allowedRoles: Array<'admin' | 'employee'>) {
    return async (request: NextRequest) => {
        const authResult = await authMiddleware(request);

        if (!authResult.authenticated || !authResult.user) {
            return NextResponse.json(
                { success: false, message: authResult.error || 'Unauthorized' },
                { status: 401 }
            );
        }

        if (!allowedRoles.includes(authResult.user.role)) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Forbidden: You do not have permission to access this resource',
                },
                { status: 403 }
            );
        }

        return { user: authResult.user };
    };
}

/**
 * Helper to create unauthorized response
 */
export function unauthorizedResponse(message = 'Unauthorized') {
    return NextResponse.json(
        { success: false, message },
        { status: 401 }
    );
}

/**
 * Helper to create forbidden response
 */
export function forbiddenResponse(message = 'Forbidden') {
    return NextResponse.json(
        { success: false, message },
        { status: 403 }
    );
}
