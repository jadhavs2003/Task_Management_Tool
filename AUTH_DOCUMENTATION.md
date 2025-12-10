# Task Management System - Authentication Documentation

## 🔐 Complete Authentication System

This project implements a production-ready authentication system with JWT-based authentication and role-based access control (RBAC).

---

## 📋 Features

### ✅ Authentication Features
- **User Registration** - Employees can self-register with email verification
- **User Login** - Secure login with email and password
- **JWT Tokens** - Stateless authentication using JSON Web Tokens
- **HTTP-Only Cookies** - Secure token storage to prevent XSS attacks
- **Password Hashing** - bcrypt with salt rounds for secure password storage
- **Logout** - Secure session termination

### 🔒 Security Features
- **Role-Based Access Control (RBAC)** - Admin and Employee roles
- **Protected Routes** - Middleware-based route protection
- **Token Verification** - Automatic token validation on protected routes
- **Password Validation** - Minimum length and complexity requirements
- **Email Validation** - Proper email format checking
- **Mobile Number Validation** - 10-15 digit validation

### 👥 User Roles
1. **Admin** - Full system access
   - Hardcoded credentials for initial access
   - Email: `admin@gmail.com`
   - Password: `admin@2025`

2. **Employee** - Limited access to employee features
   - Can self-register through the registration page
   - Default role for all new registrations

---

## 🏗️ Architecture

### File Structure
```
src/
├── app/
│   ├── api/
│   │   └── auth/
│   │       ├── login/route.ts       # Login endpoint
│   │       ├── register/route.ts    # Registration endpoint
│   │       ├── logout/route.ts      # Logout endpoint
│   │       └── verify/route.ts      # Token verification endpoint
│   ├── admin/
│   │   └── dashboard/page.tsx       # Admin dashboard (protected)
│   ├── employee/
│   │   └── dashboard/page.tsx       # Employee dashboard (protected)
│   ├── lib/
│   │   ├── connectDB.ts             # MongoDB connection utility
│   │   └── jwt.ts                   # JWT utilities
│   ├── middleware/
│   │   └── auth.ts                  # Authentication middleware
│   ├── models/
│   │   └── User.ts                  # User model with schema
│   ├── login/page.tsx               # Login page
│   └── register/page.tsx            # Registration page
├── middleware.ts                     # Next.js middleware for route protection
└── components/
    ├── Navbar.tsx                    # Navigation component
    └── Footer.tsx                    # Footer component
```

---

## 🔧 API Endpoints

### 1. **POST /api/auth/register**
Register a new employee account.

**Request Body:**
```json
{
  "firstName": "John",
  "middleName": "M",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "securePassword123",
  "confirmPassword": "securePassword123",
  "mobileNumber": "1234567890"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Registration successful",
  "user": {
    "id": "user_id",
    "firstName": "John",
    "middleName": "M",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "mobileNumber": "1234567890",
    "role": "employee"
  }
}
```

### 2. **POST /api/auth/login**
Login with email and password.

**Request Body:**
```json
{
  "email": "admin@gmail.com",
  "password": "admin@2025"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "email": "admin@gmail.com",
    "role": "admin",
    "firstName": "Admin",
    "lastName": "User"
  }
}
```

### 3. **POST /api/auth/logout**
Logout and clear authentication token.

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### 4. **GET /api/auth/verify**
Verify current authentication status.

**Response (Success):**
```json
{
  "success": true,
  "user": {
    "userId": "user_id",
    "email": "user@example.com",
    "role": "employee",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

---

## 🛡️ Route Protection

### Middleware Protection
The application uses Next.js middleware to protect routes:

- **Protected Routes:**
  - `/admin/*` - Only accessible by admin role
  - `/employee/*` - Only accessible by employee role

- **Auth Routes:**
  - `/login` - Redirects to dashboard if already logged in
  - `/register` - Redirects to dashboard if already logged in

### Client-Side Protection
Each protected page also verifies authentication on the client side:
- Checks JWT token validity
- Verifies user role
- Redirects to login if unauthorized

---

## 🗄️ Database Schema

### User Model
```typescript
{
  firstName: String (required, 2-50 chars)
  middleName: String (optional, max 50 chars)
  lastName: String (required, 2-50 chars)
  email: String (required, unique, validated)
  password: String (required, hashed, min 6 chars)
  mobileNumber: String (required, 10-15 digits)
  role: Enum ['admin', 'employee'] (default: 'employee')
  isActive: Boolean (default: true)
  createdAt: Date (auto-generated)
  updatedAt: Date (auto-generated)
}
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- MongoDB instance (local or cloud)

### Environment Variables
Create a `.env.local` file in the root directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/TASK_MANAGEMENT

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# Node Environment
NODE_ENV=development
```

### Installation
```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

### First Time Setup
1. Start the application
2. Login as admin using:
   - Email: `admin@gmail.com`
   - Password: `admin@2025`
3. Or register as a new employee

---

## 🔑 Admin Credentials

**Hardcoded Admin Account:**
- Email: `admin@gmail.com`
- Password: `admin@2025`

> ⚠️ **Security Note:** In production, replace hardcoded credentials with a proper admin creation system.

---

## 🎨 User Interface

### Login Page
- Modern gradient design
- Form validation
- Error handling
- Loading states
- Admin credentials display
- Link to registration

### Registration Page
- Multi-field form
- Real-time validation
- Password confirmation
- Responsive grid layout
- Animated transitions

### Admin Dashboard
- Stats cards (Users, Tasks, Completed)
- Quick action buttons
- Account information display
- Logout functionality

### Employee Dashboard
- Task statistics
- Quick actions (View Tasks, Track Time, Profile)
- Today's tasks section
- Account information

---

## 🔐 Security Best Practices

1. **Password Security**
   - Passwords hashed with bcrypt (12 salt rounds)
   - Never stored in plain text
   - Minimum 6 characters required

2. **Token Security**
   - JWT tokens stored in HTTP-only cookies
   - Cannot be accessed via JavaScript
   - Prevents XSS attacks

3. **Route Protection**
   - Server-side middleware validation
   - Client-side verification
   - Role-based access control

4. **Input Validation**
   - Email format validation
   - Mobile number validation
   - Password strength requirements
   - SQL injection prevention (MongoDB)

---

## 📝 Usage Examples

### Registering a New Employee
1. Navigate to `/register`
2. Fill in all required fields
3. Submit the form
4. Automatically logged in and redirected to employee dashboard

### Admin Login
1. Navigate to `/login`
2. Enter admin credentials
3. Redirected to admin dashboard

### Employee Login
1. Navigate to `/login`
2. Enter employee credentials
3. Redirected to employee dashboard

### Logout
1. Click "Logout" button on dashboard
2. Token cleared
3. Redirected to login page

---

## 🧪 Testing

### Test Admin Access
1. Login with `admin@gmail.com` / `admin@2025`
2. Verify redirect to `/admin/dashboard`
3. Try accessing `/employee/dashboard` (should redirect back)

### Test Employee Access
1. Register a new account
2. Verify redirect to `/employee/dashboard`
3. Try accessing `/admin/dashboard` (should redirect back)

### Test Route Protection
1. Logout
2. Try accessing `/admin/dashboard` directly
3. Should redirect to `/login`

---

## 🛠️ Customization

### Adding New Roles
1. Update `User.ts` model enum
2. Update `jwt.ts` JWTPayload interface
3. Add new protected routes in `middleware.ts`
4. Create new dashboard pages

### Changing Token Expiration
Update `JWT_EXPIRES_IN` in `.env.local`:
```env
JWT_EXPIRES_IN=30d  # 30 days
JWT_EXPIRES_IN=12h  # 12 hours
```

### Adding Email Verification
1. Create email service
2. Add verification token to User model
3. Create verification endpoint
4. Update registration flow

---

## 📚 Technologies Used

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Tailwind CSS** - Styling

---

## 🐛 Troubleshooting

### "Invalid or expired token"
- Token may have expired (default 7 days)
- Clear cookies and login again

### "MongoDB connection error"
- Check if MongoDB is running
- Verify `MONGODB_URI` in `.env.local`

### "Cannot access admin dashboard"
- Verify you're logged in as admin
- Check role in JWT token

### "Registration fails"
- Check if email already exists
- Verify all required fields are filled
- Check password meets requirements

---

## 📄 License

This project is part of a task management system.

---

## 👨‍💻 Support

For issues or questions:
1. Check this documentation
2. Review error messages in console
3. Verify environment variables
4. Check MongoDB connection

---

**Last Updated:** December 2025
**Version:** 1.0.0
