# Admin Seeding Script

## Overview

This script creates a default admin user in the database for first-time setup. It's designed to be **safe to run multiple times** - it will skip creation if an admin user already exists.

## Usage

### Quick Start

Run the seeding script using npm:

```bash
npm run seed:admin
```

### Default Credentials

By default, the script creates an admin account with:
- **Email:** `admin@gmail.com`
- **Password:** `admin@2025`
- **Role:** `admin`

⚠️ **IMPORTANT:** Change the default password after first login!

### Custom Credentials

You can override the default credentials using environment variables:

```bash
# Windows PowerShell
$env:ADMIN_EMAIL="your-admin@example.com"
$env:ADMIN_PASSWORD="YourSecurePassword123"
npm run seed:admin

# Windows CMD
set ADMIN_EMAIL=your-admin@example.com
set ADMIN_PASSWORD=YourSecurePassword123
npm run seed:admin

# Linux/Mac
ADMIN_EMAIL="your-admin@example.com" ADMIN_PASSWORD="YourSecurePassword123" npm run seed:admin
```

## Features

✅ **Idempotent** - Safe to run multiple times without creating duplicates  
✅ **Secure** - Passwords are hashed using bcrypt before storage  
✅ **Configurable** - Supports environment variable overrides  
✅ **Validation** - Checks for existing admin users and email conflicts  
✅ **Production-ready** - Suitable for both development and production environments

## What It Does

1. Connects to your MongoDB database
2. Checks if an admin user already exists
3. If no admin exists:
   - Creates a new admin user with hashed password
   - Sets role to "admin"
   - Displays the credentials
4. If admin exists:
   - Displays existing admin info
   - Skips creation

## Output Examples

### First Run (Admin Created)
```
🔄 Connecting to MongoDB...
✅ MongoDB connected successfully

🌱 Starting admin seeding process...

📝 Creating new admin user...

✅ Admin user created successfully!

📋 Admin Account Details:
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Email:    admin@gmail.com
   Password: admin@2025
   Name:     Admin User
   Role:     admin
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️  IMPORTANT: Please change the default password after first login!

✅ MongoDB disconnected
```

### Subsequent Runs (Admin Already Exists)
```
🔄 Connecting to MongoDB...
✅ MongoDB connected successfully

🌱 Starting admin seeding process...

ℹ️  Admin user already exists:
   Email: admin@gmail.com
   Name: Admin User
   Role: admin

✅ No action needed - admin account is already set up.

✅ MongoDB disconnected
```

## Troubleshooting

### Error: Email already registered to non-admin user

If you see this error, it means the email you're trying to use is already taken by an employee or regular user. Choose a different email for the admin account.

### Error: MongoDB connection failed

Ensure your `MONGODB_URI` environment variable is set correctly in `.env.local`:

```
MONGODB_URI=mongodb://localhost:27017/TASK_MANAGEMENT
```

## Security Notes

1. **Never commit credentials** - The script uses environment variables for sensitive data
2. **Change default password** - Always change the default password after first login
3. **Use strong passwords** - In production, use complex passwords with special characters
4. **Limit admin access** - Only create admin accounts for authorized personnel

## Integration with Application

After running this script:

1. Hard-coded admin credentials have been **removed** from the application
2. Admin authentication now validates against the **database**
3. The login flow remains **unchanged** for end users
4. Both admin and employee users authenticate through the same secure process

## When to Run

- **First-time setup** - Before deploying the application
- **After database reset** - When you've cleared the database
- **Production deployment** - As part of your deployment process
- **Never needed again** - Once admin is created, you can manage users through the admin panel
