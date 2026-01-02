#!/usr/bin/env ts-node
/**
 * Admin Seeding Script
 * 
 * This script creates a default admin user in the database if one doesn't exist.
 * It's safe to run multiple times - it will skip creation if an admin already exists.
 * 
 * Usage:
 *   npm run seed:admin:ts
 * 
 * Environment Variables Required:
 *   - MONGODB_URI: MongoDB connection string
 *   - ADMIN_EMAIL: Email for admin account (optional, defaults to admin@gmail.com)
 *   - ADMIN_PASSWORD: Password for admin account (optional, defaults to admin@2025)
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Admin configuration - can be overridden by environment variables
const ADMIN_CONFIG = {
    email: process.env.ADMIN_EMAIL || 'admin@gmail.com',
    password: process.env.ADMIN_PASSWORD || 'admin@2025',
    firstName: 'Admin',
    lastName: 'User',
    mobileNumber: '9999999999',
    role: 'admin' as const,
};

// MongoDB URI
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/TASK_MANAGEMENT';

/**
 * User Schema Definition (inline to avoid import issues)
 */
const UserSchema = new mongoose.Schema(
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
            select: false,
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
        managerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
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
        timestamps: true,
    }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error: unknown) {
        next(error instanceof Error ? error : new Error('Unknown error'));
    }
});

// Get or create User model
const User = mongoose.models.User || mongoose.model('User', UserSchema);

/**
 * Connect to MongoDB
 */
async function connectDB() {
    try {
        console.log('🔄 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ MongoDB connected successfully');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
        throw error;
    }
}

/**
 * Disconnect from MongoDB
 */
async function disconnectDB() {
    try {
        await mongoose.disconnect();
        console.log('✅ MongoDB disconnected');
    } catch (error) {
        console.error('❌ MongoDB disconnection error:', error);
    }
}

/**
 * Seed admin user
 */
async function seedAdmin() {
    try {
        console.log('\n🌱 Starting admin seeding process...\n');

        // Check if admin already exists
        const existingAdmin = await User.findOne({
            role: 'admin',
            email: ADMIN_CONFIG.email.toLowerCase()
        });

        if (existingAdmin) {
            console.log('ℹ️  Admin user already exists:');
            console.log(`   Email: ${existingAdmin.email}`);
            console.log(`   Name: ${existingAdmin.firstName} ${existingAdmin.lastName}`);
            console.log(`   Role: ${existingAdmin.role}`);
            console.log('\n✅ No action needed - admin account is already set up.\n');
            return;
        }

        // Check if email is already taken by non-admin user
        const existingUser = await User.findOne({
            email: ADMIN_CONFIG.email.toLowerCase()
        });

        if (existingUser) {
            console.error('❌ Error: Email is already registered to a non-admin user.');
            console.error(`   Please use a different email for the admin account.`);
            process.exit(1);
        }

        // Create new admin user
        console.log('📝 Creating new admin user...');

        const adminUser = new User({
            firstName: ADMIN_CONFIG.firstName,
            lastName: ADMIN_CONFIG.lastName,
            email: ADMIN_CONFIG.email.toLowerCase(),
            password: ADMIN_CONFIG.password,
            mobileNumber: ADMIN_CONFIG.mobileNumber,
            role: ADMIN_CONFIG.role,
            isActive: true,
        });

        await adminUser.save();

        console.log('\n✅ Admin user created successfully!');
        console.log('\n📋 Admin Account Details:');
        console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`   Email:    ${ADMIN_CONFIG.email}`);
        console.log(`   Password: ${ADMIN_CONFIG.password}`);
        console.log(`   Name:     ${ADMIN_CONFIG.firstName} ${ADMIN_CONFIG.lastName}`);
        console.log(`   Role:     ${ADMIN_CONFIG.role}`);
        console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('\n⚠️  IMPORTANT: Please change the default password after first login!\n');

    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('\n❌ Error seeding admin user:', errorMessage);
        throw error;
    }
}

/**
 * Main execution
 */
async function main() {
    try {
        await connectDB();
        await seedAdmin();
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    } finally {
        await disconnectDB();
    }
}

// Run the script
main();
