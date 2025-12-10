import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/app/lib/connectDB';
import User from '@/app/models/User';
import Register from '@/app/models/register';
import { generateToken } from '@/app/lib/jwt';
import bcrypt from 'bcryptjs';

// Hardcoded admin credentials
const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = 'admin@2025';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password } = body;

        // Validate input
        if (!email || !password) {
            return NextResponse.json(
                { success: false, message: 'Email and password are required' },
                { status: 400 }
            );
        }

        // Check for hardcoded admin login
        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
            // Generate token for admin
            const token = generateToken({
                userId: 'admin-hardcoded',
                email: ADMIN_EMAIL,
                role: 'admin',
                firstName: 'Admin',
                lastName: 'User',
            });

            // Create response with cookie
            const response = NextResponse.json(
                {
                    success: true,
                    message: 'Login successful',
                    user: {
                        email: ADMIN_EMAIL,
                        role: 'admin',
                        firstName: 'Admin',
                        lastName: 'User',
                    },
                },
                { status: 200 }
            );

            // Set HTTP-only cookie
            response.cookies.set('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 60 * 60 * 24 * 7, // 7 days
                path: '/',
            });

            return response;
        }

        // Connect to database for regular users
        await connectDB();

        // Find user by email in Register collection first (new registrations)
        let user = await Register.findOne({ email: email.toLowerCase() }).select('+password');

        // If not found in Register, check User collection (for backward compatibility)
        if (!user) {
            user = await User.findOne({ email: email.toLowerCase() }).select('+password');
        }

        if (!user) {
            return NextResponse.json(
                { success: false, message: 'Invalid email or password' },
                { status: 401 }
            );
        }

        // Check if user is active
        if (!user.isActive) {
            return NextResponse.json(
                { success: false, message: 'Your account has been deactivated' },
                { status: 403 }
            );
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return NextResponse.json(
                { success: false, message: 'Invalid email or password' },
                { status: 401 }
            );
        }

        // Generate JWT token
        const token = generateToken({
            userId: String(user._id),
            email: user.email,
            role: user.role,
            firstName: user.firstName,
            lastName: user.lastName,
        });

        // Create response
        const response = NextResponse.json(
            {
                success: true,
                message: 'Login successful',
                user: {
                    id: user._id,
                    firstName: user.firstName,
                    middleName: user.middleName,
                    lastName: user.lastName,
                    email: user.email,
                    mobileNumber: user.mobileNumber,
                    role: user.role,
                },
            },
            { status: 200 }
        );

        // Set HTTP-only cookie
        response.cookies.set('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: '/',
        });

        return response;
    } catch (error) {
        console.error('Login error:', error);

        // Return detailed error in development, generic in production
        const errorMessage = process.env.NODE_ENV === 'development' && error instanceof Error
            ? error.message
            : 'An error occurred during login';

        return NextResponse.json(
            { success: false, message: errorMessage },
            { status: 500 }
        );
    }
}
