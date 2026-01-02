#!/usr/bin/env node
/**
 * Verification Script
 * 
 * This script verifies that the admin seeding implementation is working correctly.
 * It checks for the admin user in the database and displays their information.
 */

const mongoose = require('mongoose');

// MongoDB URI
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/TASK_MANAGEMENT';

/**
 * User Schema Definition
 */
const UserSchema = new mongoose.Schema(
    {
        firstName: String,
        middleName: String,
        lastName: String,
        email: String,
        password: String,
        mobileNumber: String,
        role: String,
        isActive: Boolean,
        managerId: mongoose.Schema.Types.ObjectId,
        department: String,
        position: String,
    },
    {
        timestamps: true,
    }
);

const User = mongoose.models.User || mongoose.model('User', UserSchema);

/**
 * Connect to MongoDB
 */
async function connectDB() {
    try {
        console.log('🔄 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ MongoDB connected successfully\n');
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
        console.log('\n✅ MongoDB disconnected');
    } catch (error) {
        console.error('❌ MongoDB disconnection error:', error);
    }
}

/**
 * Verify admin user
 */
async function verifyAdmin() {
    try {
        console.log('🔍 Checking for admin users...\n');

        // Find all admin users
        const admins = await User.find({ role: 'admin' });

        if (admins.length === 0) {
            console.log('❌ No admin users found in database!');
            console.log('\n💡 Run the seeding script to create an admin:');
            console.log('   npm run seed:admin\n');
            return;
        }

        console.log(`✅ Found ${admins.length} admin user(s):\n`);

        admins.forEach((admin, index) => {
            console.log(`Admin #${index + 1}:`);
            console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log(`   ID:           ${admin._id}`);
            console.log(`   Email:        ${admin.email}`);
            console.log(`   Name:         ${admin.firstName} ${admin.lastName}`);
            console.log(`   Role:         ${admin.role}`);
            console.log(`   Active:       ${admin.isActive ? 'Yes' : 'No'}`);
            console.log(`   Mobile:       ${admin.mobileNumber}`);
            console.log(`   Department:   ${admin.department || 'N/A'}`);
            console.log(`   Position:     ${admin.position || 'N/A'}`);
            console.log(`   Created:      ${admin.createdAt}`);
            console.log(`   Updated:      ${admin.updatedAt}`);
            console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        });

        // Count all users by role
        const employeeCount = await User.countDocuments({ role: 'employee' });
        const userCount = await User.countDocuments({ role: 'user' });
        const totalCount = await User.countDocuments();

        console.log('📊 Database Statistics:');
        console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`   Total Users:  ${totalCount}`);
        console.log(`   Admins:       ${admins.length}`);
        console.log(`   Employees:    ${employeeCount}`);
        console.log(`   Others:       ${userCount}`);
        console.log('   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    } catch (error) {
        console.error('\n❌ Error verifying admin user:', error.message);
        throw error;
    }
}

/**
 * Main execution
 */
async function main() {
    try {
        await connectDB();
        await verifyAdmin();
    } catch (error) {
        console.error('❌ Verification failed:', error);
        process.exit(1);
    } finally {
        await disconnectDB();
    }
}

// Run the script
main();
