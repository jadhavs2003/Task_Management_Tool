import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/models';
import { handleApiError, conflictResponse, validationErrorResponse } from '@/lib/api';
import { isValidEmail, isValidMobileNumber, isValidPassword, validateRequiredFields } from '@/utils';
import type { RegisterData, UserProfile } from '@/types';

export async function POST(request: NextRequest) {
    try {
        // Connect to database
        await connectDB();

        // Parse request body
        const body: RegisterData = await request.json();
        const { firstName, middleName, lastName, email, password, confirmPassword, mobileNumber } = body;

        // Validate required fields
        const validation = validateRequiredFields(body, ['firstName', 'lastName', 'email', 'password', 'mobileNumber']);
        if (!validation.isValid) {
            return validationErrorResponse(
                `Missing required fields: ${validation.missingFields?.join(', ')}`
            );
        }

        // Validate email format
        if (!isValidEmail(email)) {
            return validationErrorResponse('Please provide a valid email address');
        }

        // Validate mobile number
        if (!isValidMobileNumber(mobileNumber)) {
            return validationErrorResponse('Please provide a valid mobile number (10-15 digits)');
        }

        // Validate password
        const passwordValidation = isValidPassword(password);
        if (!passwordValidation.isValid) {
            return validationErrorResponse(passwordValidation.message || 'Invalid password');
        }

        // Check if passwords match
        if (password !== confirmPassword) {
            return validationErrorResponse('Passwords do not match');
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return conflictResponse('User with this email already exists');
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
        const userProfile: UserProfile = {
            id: (newUser._id as any).toString(),
            firstName: newUser.firstName,
            middleName: newUser.middleName,
            lastName: newUser.lastName,
            email: newUser.email,
            mobileNumber: newUser.mobileNumber,
            role: newUser.role,
            isActive: newUser.isActive,
            createdAt: newUser.createdAt,
            updatedAt: newUser.updatedAt,
        };

        return NextResponse.json(
            {
                success: true,
                message: 'User registered successfully',
                user: userProfile,
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error('Registration error:', error);
        return handleApiError(error);
    }
}
