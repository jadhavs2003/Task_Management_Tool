import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { successResponse, handleApiError } from '@/lib/api';

export async function POST(request: NextRequest) {
    try {
        // Clear the auth cookie
        const cookieStore = await cookies();
        cookieStore.delete('auth-token');

        return NextResponse.json(
            {
                success: true,
                message: 'Logged out successfully',
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error('Logout error:', error);
        return handleApiError(error);
    }
}
