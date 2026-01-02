import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/database';
import { User } from '@/models';

/**
 * POST /api/auth/register
 * Register a new employee user
 */

export async function POST(request: NextRequest) {
    try {
        // Connect to database
        await connectDB();

        // Parse request body
        const body = await request.json();
        const { firstName, middleName, lastName, email, password, confirmPassword, mobileNumber } = body;

        // Validation
        if (!firstName || !lastName || !email || !password || !mobileNumber) {
            return NextResponse.json(
                { success: false, message: 'Please provide all required fields' },
                { status: 400 }
            );
        }

        // Check if passwords match
        if (password !== confirmPassword) {
            return NextResponse.json(
                { success: false, message: 'Passwords do not match' },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return NextResponse.json(
                { success: false, message: 'User with this email already exists' },
                { status: 409 }
            );
        }

        // Create new user
        const newUser = await User.create({
            firstName,
            middleName: middleName || undefined,
            lastName,
            email: email.toLowerCase(),
            password, // Will be hashed by the pre-save hook
            mobileNumber,
            role: 'employee', // Always set role as employee for registrations
        });

        // Return success response (without password)
        return NextResponse.json(
            {
                success: true,
                message: 'User registered successfully',
                user: {
                    id: newUser._id,
                    firstName: newUser.firstName,
                    middleName: newUser.middleName,
                    lastName: newUser.lastName,
                    email: newUser.email,
                    mobileNumber: newUser.mobileNumber,
                    role: newUser.role,
                    createdAt: newUser.createdAt,
                },
            },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error('Registration error:', error);

        // Handle validation errors
        if (error && typeof error === 'object' && 'name' in error && error.name === 'ValidationError' && 'errors' in error) {
            const validationError = error as { errors: Record<string, { message: string }> };
            const messages = Object.values(validationError.errors).map((err: { message: string }) => err.message);
            return NextResponse.json(
                { success: false, message: messages.join(', ') },
                { status: 400 }
            );
        }

        // Handle duplicate key error (email already exists)
        if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
            return NextResponse.json(
                { success: false, message: 'User with this email already exists' },
                { status: 409 }
            );
        }

        // Generic error
        return NextResponse.json(
            { success: false, message: 'Registration failed. Please try again.' },
            { status: 500 }
        );
    }
}
