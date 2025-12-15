import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { APP_CONFIG } from '@/config';
import { AuthResponse } from '@/types';

/**
 * GET /api/auth/verify
 * Verify authentication status and return user data
 */
export async function GET(request: NextRequest) {
    try {
        // Get token from cookies
        const cookieStore = await cookies();
        const token = cookieStore.get(APP_CONFIG.cookie.name)?.value;

        if (!token) {
            return NextResponse.json(
                { success: false, message: 'Not authenticated' },
                { status: 401 }
            );
        }

        // Verify token
        const payload = verifyToken(token);

        if (!payload) {
            return NextResponse.json(
                { success: false, message: 'Invalid or expired token' },
                { status: 401 }
            );
        }

        // Return user data
        return NextResponse.json(
            {
                success: true,
                user: {
                    userId: payload.userId,
                    email: payload.email,
                    role: payload.role,
                    firstName: payload.firstName,
                    lastName: payload.lastName,
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error('Auth verification error:', error);
        return NextResponse.json(
            { success: false, message: 'Authentication verification failed' },
            { status: 500 }
        );
    }
}
