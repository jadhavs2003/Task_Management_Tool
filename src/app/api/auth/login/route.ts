import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/app/lib/connectDB';
import User from '@/app/models/register';
import { generateToken } from '@/app/lib/jwt';
import { cookies } from 'next/headers';

// Fixed admin credentials
const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = 'admin@2025';

export async function POST(request: NextRequest) {
    try {
        // Parse request body
        const body = await request.json();
        const { email, password } = body;

        // Validation
        if (!email || !password) {
            return NextResponse.json(
                { success: false, message: 'Please provide email and password' },
                { status: 400 }
            );
        }

        // Check if admin login
        if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            if (password === ADMIN_PASSWORD) {
                // Generate JWT token for admin
                const token = generateToken({
                    userId: 'admin-001',
                    email: ADMIN_EMAIL,
                    role: 'admin',
                    firstName: 'Admin',
                    lastName: 'User',
                });

                // Set cookie
                const cookieStore = await cookies();
                cookieStore.set('auth-token', token, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: 'lax',
                    maxAge: 60 * 60 * 24 * 7, // 7 days
                    path: '/',
                });

                return NextResponse.json(
                    {
                        success: true,
                        message: 'Admin login successful',
                        user: {
                            userId: 'admin-001',
                            email: ADMIN_EMAIL,
                            role: 'admin',
                            firstName: 'Admin',
                            lastName: 'User',
                        },
                        redirectTo: '/admin/dashboard',
                    },
                    { status: 200 }
                );
            } else {
                return NextResponse.json(
                    { success: false, message: 'Invalid admin credentials' },
                    { status: 401 }
                );
            }
        }

        // Employee login - check database
        await connectDB();

        // Find user by email and include password field
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

        if (!user) {
            return NextResponse.json(
                { success: false, message: 'Invalid email or password' },
                { status: 401 }
            );
        }

        // Check if user is an employee
        if (user.role !== 'employee') {
            return NextResponse.json(
                { success: false, message: 'Access denied. Employee credentials required.' },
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

        // Check if user is active
        if (!user.isActive) {
            return NextResponse.json(
                { success: false, message: 'Account is inactive. Please contact admin.' },
                { status: 403 }
            );
        }

        // Generate JWT token for employee
        const token = generateToken({
            userId: (user._id as any).toString(),
            email: user.email,
            role: user.role,
            firstName: user.firstName,
            lastName: user.lastName,
        });

        // Set cookie
        const cookieStore = await cookies();
        cookieStore.set('auth-token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: '/',
        });

        return NextResponse.json(
            {
                success: true,
                message: 'Login successful',
                user: {
                    userId: (user._id as any).toString(),
                    email: user.email,
                    role: user.role,
                    firstName: user.firstName,
                    lastName: user.lastName,
                },
                redirectTo: '/employee/dashboard',
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error('Login error:', error);
        return NextResponse.json(
            { success: false, message: 'Login failed. Please try again.' },
            { status: 500 }
        );
    }
}
