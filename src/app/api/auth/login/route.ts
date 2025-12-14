import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/db';
import { User } from '@/models';
import { generateToken } from '@/lib/auth';
import { env } from '@/config';
import { successResponse, unauthorizedResponse, forbiddenResponse, handleApiError } from '@/lib/api';
import { isValidEmail } from '@/utils';
import type { AuthResponse } from '@/types';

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

        if (!isValidEmail(email)) {
            return NextResponse.json(
                { success: false, message: 'Please provide a valid email address' },
                { status: 400 }
            );
        }

        // Check if admin login
        if (email.toLowerCase() === env.ADMIN_EMAIL.toLowerCase()) {
            if (password === env.ADMIN_PASSWORD) {
                // Generate JWT token for admin
                const token = generateToken({
                    userId: 'admin-001',
                    email: env.ADMIN_EMAIL,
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

                const response: AuthResponse = {
                    success: true,
                    message: 'Admin login successful',
                    user: {
                        userId: 'admin-001',
                        email: env.ADMIN_EMAIL,
                        role: 'admin',
                        firstName: 'Admin',
                        lastName: 'User',
                    },
                    redirectTo: '/admin/dashboard',
                };

                return NextResponse.json(response, { status: 200 });
            } else {
                return unauthorizedResponse('Invalid admin credentials');
            }
        }

        // Employee login - check database
        await connectDB();

        // Find user by email and include password field
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

        if (!user) {
            return unauthorizedResponse('Invalid email or password');
        }

        // Check if user is an employee
        if (user.role !== 'employee') {
            return forbiddenResponse('Access denied. Employee credentials required.');
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return unauthorizedResponse('Invalid email or password');
        }

        // Check if user is active
        if (!user.isActive) {
            return forbiddenResponse('Account is inactive. Please contact admin.');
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

        const response: AuthResponse = {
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
        };

        return NextResponse.json(response, { status: 200 });
    } catch (error: any) {
        console.error('Login error:', error);
        return handleApiError(error);
    }
}
