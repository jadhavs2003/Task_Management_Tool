import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { APP_CONFIG } from '@/config';
import { ApiResponse } from '@/types';

/**
 * POST /api/auth/logout
 * Clear authentication cookie and log out user
 */
export async function POST(request: NextRequest) {
    try {
        // Clear the auth cookie
        const cookieStore = await cookies();
        cookieStore.delete(APP_CONFIG.cookie.name);

        return NextResponse.json(
            {
                success: true,
                message: 'Logged out successfully',
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error('Logout error:', error);
        return NextResponse.json(
            { success: false, message: 'Logout failed' },
            { status: 500 }
        );
    }
}
