import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { APP_CONFIG } from '@/config';
import { connectDB } from '@/lib/database';
import User from '@/models/User';

/**
 * GET /api/employee/profile
 * Get complete employee profile data
 */
export async function GET(_request: NextRequest) {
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

        // Connect to database
        await connectDB();

        // Fetch complete user data from database
        const user = await User.findById(payload.userId).select('-password');

        if (!user) {
            return NextResponse.json(
                { success: false, message: 'User not found' },
                { status: 404 }
            );
        }

        // Return complete profile data
        return NextResponse.json(
            {
                success: true,
                profile: {
                    userId: user._id,
                    firstName: user.firstName,
                    middleName: user.middleName || '',
                    lastName: user.lastName,
                    email: user.email,
                    mobileNumber: user.mobileNumber,
                    role: user.role,
                    isActive: user.isActive,
                    createdAt: user.createdAt,
                    updatedAt: user.updatedAt,
                },
            },
            { status: 200 }
        );
    } catch (error: unknown) {
        console.error('Profile fetch error:', error);
        return NextResponse.json(
            { success: false, message: 'Failed to fetch profile data' },
            { status: 500 }
        );
    }
}
