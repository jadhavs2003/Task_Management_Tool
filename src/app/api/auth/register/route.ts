import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/app/lib/connectDB';
import Register from '@/app/models/register';
import { generateToken } from '@/app/lib/jwt';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { firstName, middleName, lastName, email, password, confirmPassword, mobileNumber } = body;

        // Validate required fields
        if (!firstName || !lastName || !email || !password || !mobileNumber) {
            return NextResponse.json(
                { success: false, message: 'All required fields must be provided' },
                { status: 400 }
            );
        }

        // Validate password match
        if (password !== confirmPassword) {
            return NextResponse.json(
                { success: false, message: 'Passwords do not match' },
                { status: 400 }
            );
        }

        // Validate password length
        if (password.length < 6) {
            return NextResponse.json(
                { success: false, message: 'Password must be at least 6 characters long' },
                { status: 400 }
            );
        }

        // Validate email format
        const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
        if (!emailRegex.test(email)) {
            return NextResponse.json(
                { success: false, message: 'Please provide a valid email address' },
                { status: 400 }
            );
        }

        // Validate mobile number format
        const mobileRegex = /^[0-9]{10,15}$/;
        if (!mobileRegex.test(mobileNumber)) {
            return NextResponse.json(
                { success: false, message: 'Please provide a valid mobile number (10-15 digits)' },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Check if user already exists
        const existingUser = await Register.findOne({ email: email.toLowerCase() });

        if (existingUser) {
            return NextResponse.json(
                { success: false, message: 'An account with this email already exists' },
                { status: 409 }
            );
        }

        // Create new user (default role is 'employee')
        const newUser = await Register.create({
            firstName: firstName.trim(),
            middleName: middleName?.trim() || undefined,
            lastName: lastName.trim(),
            email: email.toLowerCase().trim(),
            password,
            mobileNumber: mobileNumber.trim(),
            role: 'employee', // All registrations default to employee
            isActive: true,
        });

        // Generate JWT token
        const token = generateToken({
            userId: String(newUser._id),
            email: newUser.email,
            role: newUser.role,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
        });

        // Create response
        const response = NextResponse.json(
            {
                success: true,
                message: 'Registration successful',
                user: {
                    id: newUser._id,
                    firstName: newUser.firstName,
                    middleName: newUser.middleName,
                    lastName: newUser.lastName,
                    email: newUser.email,
                    mobileNumber: newUser.mobileNumber,
                    role: newUser.role,
                },
            },
            { status: 201 }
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
    } catch (error: unknown) {
        console.error('Registration error:', error);

        // Handle mongoose validation errors
        if (error && typeof error === 'object' && 'name' in error) {
            if (error.name === 'ValidationError') {
                const validationError = error as { errors?: Record<string, { message: string }> };
                const firstError = validationError.errors
                    ? Object.values(validationError.errors)[0]?.message
                    : 'Validation error. Please check your input.';
                return NextResponse.json(
                    { success: false, message: firstError },
                    { status: 400 }
                );
            }

            if (error.name === 'MongoServerError' && 'code' in error && error.code === 11000) {
                return NextResponse.json(
                    { success: false, message: 'An account with this email already exists' },
                    { status: 409 }
                );
            }
        }

        // Return detailed error in development, generic in production
        const errorMessage = process.env.NODE_ENV === 'development' && error instanceof Error
            ? error.message
            : 'An error occurred during registration';

        return NextResponse.json(
            { success: false, message: errorMessage },
            { status: 500 }
        );
    }
}
