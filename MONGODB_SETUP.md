# Task Management - MongoDB Setup Guide

## 📋 Overview
This project now includes a complete MongoDB integration with user registration functionality.

## 🚀 What's Been Implemented

### 1. **MongoDB Connection** (`src/app/lib/connectDB.ts`)
- ✅ Complete connection logic with caching
- ✅ Error handling and logging
- ✅ Connection pooling for performance
- ✅ Prevents multiple connections in development

### 2. **User/Register Schema** (`src/app/models/register.ts`)
- ✅ Complete Mongoose schema with validation
- ✅ Password hashing with bcrypt
- ✅ Email uniqueness validation
- ✅ Role-based access (admin, employee, user)
- ✅ Timestamps (createdAt, updatedAt)
- ✅ Password comparison method for login

### 3. **Registration API** (`src/app/api/register/route.ts`)
- ✅ POST endpoint for user registration
- ✅ Input validation
- ✅ Duplicate email checking
- ✅ Password matching verification
- ✅ Comprehensive error handling

### 4. **Registration Form** (`src/app/register/page.tsx`)
- ✅ Client-side form with state management
- ✅ Real-time validation
- ✅ Loading states
- ✅ Error and success messages
- ✅ Auto-redirect to login after successful registration

## ⚙️ Environment Setup

Create a `.env.local` file in the root directory with:

```env
# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/TASK_MANAGEMENT

# For MongoDB Atlas (cloud):
# MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/TASK_MANAGEMENT

# JWT Secret (optional, for future authentication)
JWT_SECRET=your-super-secret-jwt-key-change-this
```

## 🗄️ Database Schema

### User Collection
```javascript
{
  firstName: String (required, 2-50 chars),
  middleName: String (optional, max 50 chars),
  lastName: String (required, 2-50 chars),
  email: String (required, unique, validated),
  password: String (required, hashed, min 6 chars),
  mobileNumber: String (required, 10-15 digits),
  role: String (enum: 'admin', 'employee', 'user', default: 'user'),
  isActive: Boolean (default: true),
  createdAt: Date (auto-generated),
  updatedAt: Date (auto-generated)
}
```

## 🧪 Testing the Registration

1. **Start MongoDB** (if using local):
   ```bash
   # Make sure MongoDB is running on localhost:27017
   # Or update MONGODB_URI in .env.local with your connection string
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Navigate to registration**:
   - Open: `http://localhost:3000/register`
   - Fill in the form
   - Submit and check for success message

4. **Verify in MongoDB**:
   ```bash
   # Using MongoDB Compass or mongo shell
   use TASK_MANAGEMENT
   db.users.find().pretty()
   ```

## 📝 API Endpoints

### POST `/api/register`
Register a new user

**Request Body:**
```json
{
  "firstName": "John",
  "middleName": "M",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123",
  "mobileNumber": "1234567890"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "...",
    "firstName": "John",
    "middleName": "M",
    "lastName": "Doe",
    "email": "john@example.com",
    "mobileNumber": "1234567890",
    "role": "user",
    "createdAt": "2025-12-11T..."
  }
}
```

**Error Response (400/409/500):**
```json
{
  "success": false,
  "message": "Error description"
}
```

## 🔒 Security Features

- ✅ Passwords are hashed using bcrypt (10 salt rounds)
- ✅ Passwords are never returned in API responses
- ✅ Email validation with regex
- ✅ Input sanitization (trim, lowercase for emails)
- ✅ Duplicate email prevention
- ✅ Client and server-side validation

## 🐛 Troubleshooting

### Connection Issues
- **Error: "MongoDB connection error"**
  - Check if MongoDB is running
  - Verify MONGODB_URI in `.env.local`
  - Check network connectivity (for Atlas)

### Registration Fails
- **"User already exists"**
  - Email is already registered
  - Try a different email

- **"Passwords do not match"**
  - Ensure password and confirmPassword are identical

- **Validation errors**
  - Check all required fields are filled
  - Ensure mobile number is 10-15 digits
  - Password must be at least 6 characters

## 📚 Next Steps

Consider implementing:
- [ ] Login functionality
- [ ] JWT authentication
- [ ] Password reset
- [ ] Email verification
- [ ] User profile management
- [ ] Admin dashboard

## 🛠️ Technologies Used

- **Next.js 15** - React framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **bcryptjs** - Password hashing
- **TypeScript** - Type safety

---

**Created:** December 11, 2025
**Status:** ✅ Fully Functional
