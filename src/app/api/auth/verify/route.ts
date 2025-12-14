import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { unauthorizedResponse, handleApiError } from '@/lib/api';
import type { VerifyResponse } from '@/types';

export async function GET(request: NextRequest) {
    try {
        // Get token from cookies
        const cookieStore = await cookies();
        const token = cookieStore.get('auth-token')?.value;

        if (!token) {
            return unauthorizedResponse('Not authenticated');
        }

        // Verify token
        const payload = verifyToken(token);

        if (!payload) {
            return unauthorizedResponse('Invalid or expired token');
        }

        // Return user data
        const response: VerifyResponse = {
            success: true,
            user: {
                userId: payload.userId,
                email: payload.email,
                role: payload.role,
                firstName: payload.firstName,
                lastName: payload.lastName,
            },
        };

        return NextResponse.json(response, { status: 200 });
    } catch (error: any) {
        console.error('Auth verification error:', error);
        return handleApiError(error);
    }
}
