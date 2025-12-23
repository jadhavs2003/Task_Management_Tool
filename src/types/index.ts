/**
 * Core TypeScript type definitions for the Task Management application
 */

// User related types
export interface User {
    _id: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    mobileNumber: string;
    role: UserRole;
    isActive: boolean;
    department?: string;
    managerId?: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export type UserRole = 'admin' | 'employee' | 'manager';

// JWT Payload type
export interface JWTPayload {
    userId: string;
    email: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    iat?: number;
    exp?: number;
}

// API Response types
export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
    redirectTo?: string;
}

export interface AuthResponse extends ApiResponse {
    user?: {
        userId: string;
        email: string;
        role: UserRole;
        firstName: string;
        lastName: string;
    };
    redirectTo?: string;
}

// Form data types
export interface LoginFormData {
    email: string;
    password: string;
}

export interface RegisterFormData {
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    mobileNumber: string;
}

// Task related types (for future implementation)
export interface Task {
    _id: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    assignedTo?: string;
    createdBy: string;
    dueDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
