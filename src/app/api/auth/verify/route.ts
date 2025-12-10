import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware } from '@/app/middleware/auth';

export async function GET(request: NextRequest) {
    try {
        const authResult = await authMiddleware(request);

        if (!authResult.authenticated || !authResult.user) {
            return NextResponse.json(
                { success: false, message: authResult.error || 'Unauthorized' },
                { status: 401 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                user: authResult.user,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Verify token error:', error);
        return NextResponse.json(
            { success: false, message: 'An error occurred during verification' },
            { status: 500 }
        );
    }
}
