import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { ApiResponse } from '@/types';

/**
 * GET /api/users
 * Get all users (admin only)
 * TODO: Implement user listing functionality
 */
export async function GET(_request: NextRequest) {
    try {
        const user = await requireAuth();

        if (user.role !== 'admin') {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Admin access required' },
                { status: 403 }
            );
        }

        // TODO: Implement user listing
        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: 'User listing endpoint - To be implemented',
                data: [],
            },
            { status: 200 }
        );
    } catch (error: unknown) {
        console.error('Users API error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, message: 'Failed to fetch users' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/users
 * Create a new user (admin only)
 * TODO: Implement user creation functionality
 */
export async function POST(_request: NextRequest) {
    try {
        const user = await requireAuth();

        if (user.role !== 'admin') {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'Admin access required' },
                { status: 403 }
            );
        }

        // TODO: Implement user creation
        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: 'User creation endpoint - To be implemented',
            },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error('Users API error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, message: 'Failed to create user' },
            { status: 500 }
        );
    }
}
