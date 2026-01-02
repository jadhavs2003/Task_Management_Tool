import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { UserRole } from '@/types';

// Interface for User document
export interface IUser extends Document {
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    password: string;
    mobileNumber: string;
    role: UserRole;
    isActive: boolean;
    // Hierarchy fields
    managerIds?: mongoose.Types.ObjectId[];
    department?: string;
    position?: string;
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}

// User Schema
const UserSchema = new Schema<IUser>(
    {
        firstName: {
            type: String,
            required: [true, 'First name is required'],
            trim: true,
            minlength: [2, 'First name must be at least 2 characters'],
            maxlength: [50, 'First name cannot exceed 50 characters'],
        },
        middleName: {
            type: String,
            trim: true,
            maxlength: [50, 'Middle name cannot exceed 50 characters'],
        },
        lastName: {
            type: String,
            required: [true, 'Last name is required'],
            trim: true,
            minlength: [2, 'Last name must be at least 2 characters'],
            maxlength: [50, 'Last name cannot exceed 50 characters'],
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                'Please provide a valid email address',
            ],
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false, // Don't return password by default in queries
        },
        mobileNumber: {
            type: String,
            required: [true, 'Mobile number is required'],
            trim: true,
            match: [/^[0-9]{10,15}$/, 'Please provide a valid mobile number'],
        },
        role: {
            type: String,
            enum: ['admin', 'employee', 'user'],
            default: 'employee',
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        // Hierarchy fields - support multiple managers
        managerIds: {
            type: [Schema.Types.ObjectId],
            ref: 'User',
            default: [],
        },
        department: {
            type: String,
            trim: true,
            maxlength: [100, 'Department cannot exceed 100 characters'],
        },
        position: {
            type: String,
            trim: true,
            maxlength: [100, 'Position cannot exceed 100 characters'],
        },
    },
    {
        timestamps: true, // Automatically adds createdAt and updatedAt fields
    }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
    // Only hash the password if it has been modified (or is new)
    if (!this.isModified('password')) {
        return next();
    }

    try {
        // Generate salt and hash password
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error: unknown) {
        next(error instanceof Error ? error : new Error('Unknown error'));
    }
});

// Method to compare password for login
UserSchema.methods.comparePassword = async function (
    candidatePassword: string
): Promise<boolean> {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch {
        throw new Error('Password comparison failed');
    }
};

// Create and export the model
// Use singleton pattern to prevent model recompilation in development
const User: Model<IUser> =
    mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
