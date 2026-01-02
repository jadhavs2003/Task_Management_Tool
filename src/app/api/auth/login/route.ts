import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/database';
import { User } from '@/models';
import { generateToken } from '@/lib/auth';
import { env, APP_CONFIG } from '@/config';
import { AuthResponse, LoginFormData } from '@/types';

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 */
export async function POST(request: NextRequest) {
    try {
        // Parse request body
        const body: LoginFormData = await request.json();
        const { email, password } = body;

        // Validation
        if (!email || !password) {
            return NextResponse.json<AuthResponse>(
                { success: false, message: 'Please provide email and password' },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Find user by email and include password field
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

        if (!user) {
            return NextResponse.json<AuthResponse>(
                { success: false, message: 'Invalid email or password' },
                { status: 401 }
            );
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return NextResponse.json<AuthResponse>(
                { success: false, message: 'Invalid email or password' },
                { status: 401 }
            );
        }

        // Check if user is active
        if (!user.isActive) {
            return NextResponse.json<AuthResponse>(
                { success: false, message: 'Account is inactive. Please contact admin.' },
                { status: 403 }
            );
        }

        // Determine redirect path based on role
        const redirectTo = user.role === 'admin'
            ? APP_CONFIG.routes.dashboard.admin
            : APP_CONFIG.routes.dashboard.employee;

        // Generate JWT token
        const userId = typeof user._id === 'string' ? user._id : String(user._id);
        const token = generateToken({
            userId,
            email: user.email,
            role: user.role,
            firstName: user.firstName,
            lastName: user.lastName,
        });

        // Create response with cookie
        const response = NextResponse.json<AuthResponse>(
            {
                success: true,
                message: 'Login successful',
                user: {
                    userId,
                    email: user.email,
                    role: user.role,
                    firstName: user.firstName,
                    lastName: user.lastName,
                },
                redirectTo,
            },
            { status: 200 }
        );

        // Set cookie in response
        response.cookies.set(APP_CONFIG.cookie.name, token, {
            httpOnly: APP_CONFIG.cookie.httpOnly,
            secure: env.NODE_ENV === 'production',
            sameSite: APP_CONFIG.cookie.sameSite,
            maxAge: APP_CONFIG.cookie.maxAge,
            path: APP_CONFIG.cookie.path,
        });

        return response;
    } catch (error: unknown) {
        console.error('Login error:', error);
        return NextResponse.json<AuthResponse>(
            { success: false, message: 'Login failed. Please try again.' },
            { status: 500 }
        );
    }
}
