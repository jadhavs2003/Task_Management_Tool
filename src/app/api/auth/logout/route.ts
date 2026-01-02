import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { APP_CONFIG } from '@/config';

/**
 * POST /api/auth/logout
 * Clear authentication cookie and log out user
 */
export async function POST() {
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
    } catch (error: unknown) {
        console.error('Logout error:', error);
        return NextResponse.json(
            { success: false, message: 'Logout failed' },
            { status: 500 }
        );
    }
}
