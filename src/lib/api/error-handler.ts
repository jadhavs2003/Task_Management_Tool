import { NextResponse } from 'next/server';
import { errorResponse } from './response';

/**
 * Handle API errors consistently
 */
export function handleApiError(error: any): NextResponse {
    console.error('API Error:', error);

    // Mongoose validation error
    if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors).map((err: any) => err.message);
        return NextResponse.json(
            {
                success: false,
                message: messages.join(', '),
                errors: Object.keys(error.errors).map((field) => ({
                    field,
                    message: error.errors[field].message,
                })),
            },
            { status: 400 }
        );
    }

    // Mongoose duplicate key error
    if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        return errorResponse(
            `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`,
            409
        );
    }

    // Mongoose cast error (invalid ObjectId)
    if (error.name === 'CastError') {
        return errorResponse('Invalid ID format', 400);
    }

    // JWT errors
    if (error.name === 'JsonWebTokenError') {
        return errorResponse('Invalid token', 401);
    }

    if (error.name === 'TokenExpiredError') {
        return errorResponse('Token expired', 401);
    }

    // Custom error with status code
    if (error.statusCode) {
        return errorResponse(error.message, error.statusCode);
    }

    // Generic error
    return errorResponse(
        error.message || 'An unexpected error occurred',
        500
    );
}

/**
 * Async error handler wrapper for API routes
 */
export function withErrorHandler(
    handler: (request: Request, context?: any) => Promise<NextResponse>
) {
    return async (request: Request, context?: any) => {
        try {
            return await handler(request, context);
        } catch (error) {
            return handleApiError(error);
        }
    };
}
