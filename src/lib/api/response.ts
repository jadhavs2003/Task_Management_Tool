import { NextResponse } from 'next/server';
import { ApiResponse, ApiError } from '@/types';

/**
 * Create a successful API response
 */
export function successResponse<T>(
    data: T,
    message: string = 'Success',
    status: number = 200
): NextResponse<ApiResponse<T>> {
    return NextResponse.json(
        {
            success: true,
            message,
            data,
        },
        { status }
    );
}

/**
 * Create an error API response
 */
export function errorResponse(
    message: string,
    status: number = 500,
    error?: string
): NextResponse<ApiError> {
    return NextResponse.json(
        {
            success: false,
            message,
            error,
        },
        { status }
    );
}

/**
 * Create a validation error response
 */
export function validationErrorResponse(
    message: string,
    errors?: Array<{ field: string; message: string }>
): NextResponse {
    return NextResponse.json(
        {
            success: false,
            message,
            errors,
        },
        { status: 400 }
    );
}

/**
 * Create an unauthorized response
 */
export function unauthorizedResponse(
    message: string = 'Unauthorized'
): NextResponse<ApiError> {
    return errorResponse(message, 401);
}

/**
 * Create a forbidden response
 */
export function forbiddenResponse(
    message: string = 'Forbidden'
): NextResponse<ApiError> {
    return errorResponse(message, 403);
}

/**
 * Create a not found response
 */
export function notFoundResponse(
    message: string = 'Resource not found'
): NextResponse<ApiError> {
    return errorResponse(message, 404);
}

/**
 * Create a conflict response
 */
export function conflictResponse(
    message: string = 'Resource already exists'
): NextResponse<ApiError> {
    return errorResponse(message, 409);
}
