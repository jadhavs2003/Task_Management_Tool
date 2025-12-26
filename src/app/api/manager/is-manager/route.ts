import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/database';
import { User } from '@/models';
import { ApiResponse } from '@/types';

/**
 * GET /api/manager/is-manager
 * Check if the current user is a manager (has subordinates in hierarchy)
 */
export async function GET(request: NextRequest) {
    try {
        // Verify authentication
        const user = await requireAuth();

        // Connect to database
        await connectDB();

        // Get the user from database to get the ObjectId
        let dbUser = null;
        try {
            dbUser = await User.findOne({ 
                _id: user.userId,
            });
        } catch (error) {
            // If userId is not a valid ObjectId, try finding by email
        }

        if (!dbUser) {
            dbUser = await User.findOne({ 
                email: user.email,
            });
        }

        if (!dbUser) {
            return NextResponse.json<ApiResponse>(
                { success: false, message: 'User not found' },
                { status: 404 }
            );
        }

        // Check if user has subordinates (is a manager)
        // A user is a manager if there are employees where this user's ID is in their managerIds array
        const subordinateCount = await User.countDocuments({
            managerIds: { $in: [dbUser._id] }
        });

        const isManager = subordinateCount > 0;

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: 'Manager status checked successfully',
                data: {
                    isManager,
                    subordinateCount,
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error('Is manager API error:', error);
        return NextResponse.json<ApiResponse>(
            {
                success: false,
                message: 'Failed to check manager status'
            },
            { status: 500 }
        );
    }
}

