/**
 * Authentication-related TypeScript type definitions
 */

export type UserRole = 'admin' | 'employee' | 'user';

export interface JWTPayload {
    userId: string;
    email: string;
    role: UserRole;
    firstName: string;
    lastName: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    mobileNumber: string;
}

export interface AuthUser {
    userId: string;
    email: string;
    role: UserRole;
    firstName: string;
    lastName: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    user?: AuthUser;
    redirectTo?: string;
}

export interface VerifyResponse {
    success: boolean;
    user?: AuthUser;
    message?: string;
}
