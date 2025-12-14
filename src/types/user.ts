/**
 * User-related TypeScript type definitions
 */

import { UserRole } from './auth';

export interface IUser {
    _id: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    password: string;
    mobileNumber: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface UserProfile {
    id: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    mobileNumber: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateUserData {
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    password: string;
    mobileNumber: string;
    role?: UserRole;
}

export interface UpdateUserData {
    firstName?: string;
    middleName?: string;
    lastName?: string;
    email?: string;
    mobileNumber?: string;
    isActive?: boolean;
}
