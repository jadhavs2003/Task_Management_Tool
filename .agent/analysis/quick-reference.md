# Quick Reference Guide

## 🚀 Quick Start

### Import Cheat Sheet

```typescript
// ─── Configuration ───────────────────────────────────
import { env, siteConfig } from '@/config';

// ─── Types ───────────────────────────────────────────
import type { 
    AuthResponse, 
    UserProfile, 
    ApiResponse 
} from '@/types';

// ─── Database ────────────────────────────────────────
import { connectDB } from '@/lib/db';
import { User } from '@/models';

// ─── Authentication ──────────────────────────────────
import { 
    generateToken, 
    verifyToken, 
    getCurrentUser,
    requireAuth,
    hasRole 
} from '@/lib/auth';

// ─── API Utilities ───────────────────────────────────
import { 
    successResponse, 
    errorResponse, 
    handleApiError,
    unauthorizedResponse,
    forbiddenResponse,
    notFoundResponse 
} from '@/lib/api';

// ─── Utilities ───────────────────────────────────────
import { 
    isValidEmail, 
    isValidPassword,
    formatDate,
    formatFullName 
} from '@/utils';

// ─── Components ──────────────────────────────────────
import { 
    PublicNavbar, 
    Footer,
    DashboardNavbar 
} from '@/components/layout';
```

---

## 📝 Common Patterns

### API Route Template

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/models';
import { handleApiError, successResponse } from '@/lib/api';
import { requireAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        // Require authentication
        const currentUser = await requireAuth();
        
        // Connect to database
        await connectDB();
        
        // Your logic here
        const data = await User.find();
        
        // Return success response
        return successResponse(data, 'Data retrieved successfully');
    } catch (error) {
        return handleApiError(error);
    }
}
```

### Protected Page Template

```typescript
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function ProtectedPage() {
    const user = await getCurrentUser();
    
    if (!user) {
        redirect('/login');
    }
    
    return (
        <div>
            <h1>Welcome, {user.firstName}!</h1>
        </div>
    );
}
```

### Form Validation Pattern

```typescript
import { isValidEmail, isValidPassword } from '@/utils';

function validateForm(data: any) {
    const errors: string[] = [];
    
    if (!isValidEmail(data.email)) {
        errors.push('Invalid email address');
    }
    
    const passwordCheck = isValidPassword(data.password);
    if (!passwordCheck.isValid) {
        errors.push(passwordCheck.message!);
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
}
```

---

## 🔑 Environment Variables

```bash
# .env.local
MONGODB_URI=mongodb://localhost:27017/TASK_MANAGEMENT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

**Access in code:**
```typescript
import { env } from '@/config';

console.log(env.MONGODB_URI);
console.log(env.JWT_SECRET);
```

---

## 🛣️ Routes Reference

### Public Routes
```typescript
import { siteConfig } from '@/config';

// Access routes
siteConfig.routes.public.home        // '/'
siteConfig.routes.public.login       // '/login'
siteConfig.routes.public.register    // '/register'
siteConfig.routes.public.about       // '/about'
siteConfig.routes.public.features    // '/features'
siteConfig.routes.public.contact     // '/contact'
```

### Protected Routes
```typescript
siteConfig.routes.admin.dashboard    // '/admin/dashboard'
siteConfig.routes.employee.dashboard // '/employee/dashboard'
```

### API Endpoints
```typescript
siteConfig.api.auth.login            // '/api/auth/login'
siteConfig.api.auth.logout           // '/api/auth/logout'
siteConfig.api.auth.register         // '/api/auth/register'
siteConfig.api.auth.verify           // '/api/auth/verify'
```

---

## 🔐 Authentication Helpers

### Check Authentication
```typescript
import { isAuthenticated, getCurrentUser } from '@/lib/auth';

// Check if authenticated
const isAuth = await isAuthenticated();

// Get current user
const user = await getCurrentUser();
if (user) {
    console.log(user.email, user.role);
}
```

### Require Authentication
```typescript
import { requireAuth, requireRole } from '@/lib/auth';

// Require any authenticated user
const user = await requireAuth(); // Throws if not authenticated

// Require specific role
const admin = await requireRole(['admin']); // Throws if not admin
```

### Check Role
```typescript
import { hasRole } from '@/lib/auth';

// Check if user has role
const isAdmin = await hasRole(['admin']);
const isEmployee = await hasRole(['employee']);
const isAdminOrEmployee = await hasRole(['admin', 'employee']);
```

---

## 📊 API Response Helpers

### Success Response
```typescript
import { successResponse } from '@/lib/api';

return successResponse(
    { id: 1, name: 'John' },  // data
    'User created successfully', // message
    201                           // status code (optional)
);
```

### Error Responses
```typescript
import { 
    errorResponse,
    unauthorizedResponse,
    forbiddenResponse,
    notFoundResponse,
    conflictResponse,
    validationErrorResponse 
} from '@/lib/api';

// Generic error
return errorResponse('Something went wrong', 500);

// Specific errors
return unauthorizedResponse('Please login');
return forbiddenResponse('Access denied');
return notFoundResponse('User not found');
return conflictResponse('Email already exists');
return validationErrorResponse('Invalid input', [
    { field: 'email', message: 'Invalid email' }
]);
```

### Error Handling
```typescript
import { handleApiError } from '@/lib/api';

try {
    // Your code
} catch (error) {
    return handleApiError(error); // Automatically handles all error types
}
```

---

## ✅ Validation Helpers

### Email Validation
```typescript
import { isValidEmail } from '@/utils';

if (!isValidEmail(email)) {
    return errorResponse('Invalid email address', 400);
}
```

### Password Validation
```typescript
import { isValidPassword } from '@/utils';

const check = isValidPassword(password);
if (!check.isValid) {
    return errorResponse(check.message!, 400);
}
```

### Required Fields
```typescript
import { validateRequiredFields } from '@/utils';

const validation = validateRequiredFields(data, [
    'firstName', 'lastName', 'email'
]);

if (!validation.isValid) {
    return errorResponse(
        `Missing: ${validation.missingFields?.join(', ')}`,
        400
    );
}
```

---

## 🎨 Formatting Helpers

### Date Formatting
```typescript
import { formatDate, formatDateTime, formatRelativeTime } from '@/utils';

formatDate(new Date())           // "December 14, 2025"
formatDateTime(new Date())       // "December 14, 2025, 11:30 PM"
formatRelativeTime(new Date())   // "just now" or "2 hours ago"
```

### Name Formatting
```typescript
import { formatFullName } from '@/utils';

formatFullName('John', 'Doe')              // "John Doe"
formatFullName('John', 'Doe', 'Michael')   // "John Michael Doe"
```

### Text Formatting
```typescript
import { capitalize, truncate } from '@/utils';

capitalize('hello world')        // "Hello world"
truncate('Long text...', 10)     // "Long te..."
```

---

## 🗄️ Database Operations

### Connect to Database
```typescript
import { connectDB } from '@/lib/db';

await connectDB(); // Automatically cached
```

### User Model Operations
```typescript
import { User } from '@/models';

// Find user
const user = await User.findOne({ email: 'user@example.com' });

// Create user
const newUser = await User.create({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    password: 'password123',
    mobileNumber: '1234567890',
    role: 'employee'
});

// Update user
await User.findByIdAndUpdate(userId, { isActive: false });

// Delete user
await User.findByIdAndDelete(userId);

// Find with password (excluded by default)
const user = await User.findOne({ email }).select('+password');

// Compare password
const isValid = await user.comparePassword('password123');
```

---

## 🔄 Middleware Behavior

### Public Routes (No Auth Required)
- `/` - Home
- `/about` - About
- `/features` - Features
- `/contact` - Contact
- `/login` - Login (redirects to dashboard if authenticated)
- `/register` - Register (redirects to dashboard if authenticated)

### Protected Routes
- `/admin/*` - Admin only
- `/employee/*` - Employee only

### Automatic Redirects
- Not authenticated → `/login`
- Admin accessing employee routes → `/admin/dashboard`
- Employee accessing admin routes → `/employee/dashboard`
- Authenticated user accessing login/register → Dashboard

---

## 📦 Type Definitions

### Auth Types
```typescript
import type { 
    UserRole,           // 'admin' | 'employee' | 'user'
    JWTPayload,         // JWT token payload
    LoginCredentials,   // Login form data
    RegisterData,       // Registration form data
    AuthUser,           // Authenticated user data
    AuthResponse,       // Login/register response
    VerifyResponse      // Verify endpoint response
} from '@/types';
```

### User Types
```typescript
import type { 
    IUser,              // User document interface
    UserProfile,        // User profile (without password)
    CreateUserData,     // Data for creating user
    UpdateUserData      // Data for updating user
} from '@/types';
```

### API Types
```typescript
import type { 
    ApiResponse,        // Generic API response
    ApiError,           // Error response
    PaginatedResponse,  // Paginated data response
    ValidationError     // Validation error
} from '@/types';
```

---

## 🎯 Best Practices

### 1. Always Use Centralized Imports
```typescript
// ❌ Don't
import { connectDB } from '@/app/lib/connectDB';

// ✅ Do
import { connectDB } from '@/lib/db';
```

### 2. Use Type-Safe Responses
```typescript
// ❌ Don't
return NextResponse.json({ success: true, data: user });

// ✅ Do
import type { ApiResponse } from '@/types';
const response: ApiResponse<UserProfile> = {
    success: true,
    message: 'Success',
    data: user
};
return NextResponse.json(response);
```

### 3. Use Error Handler
```typescript
// ❌ Don't
catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
}

// ✅ Do
catch (error) {
    return handleApiError(error);
}
```

### 4. Validate Input
```typescript
// ❌ Don't
const user = await User.create(data);

// ✅ Do
if (!isValidEmail(data.email)) {
    return validationErrorResponse('Invalid email');
}
const user = await User.create(data);
```

### 5. Use Configuration
```typescript
// ❌ Don't
const apiUrl = '/api/auth/login';

// ✅ Do
import { siteConfig } from '@/config';
const apiUrl = siteConfig.api.auth.login;
```

---

## 🆘 Troubleshooting

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
npm install

# Rebuild
npm run build
```

### Import Errors
```typescript
// If you see "Module not found"
// 1. Check the file exists
// 2. Check the import path
// 3. Check barrel exports (index.ts)
// 4. Restart TypeScript server in VS Code
```

### Type Errors
```typescript
// If you see type errors
// 1. Check type imports
// 2. Ensure types are exported
// 3. Restart TypeScript server
// 4. Check tsconfig.json paths
```

---

## 📚 Additional Resources

- **Full Documentation:** `.agent/analysis/README.md`
- **Refactoring Summary:** `.agent/analysis/refactoring-summary.md`
- **Visual Guide:** `.agent/analysis/visual-guide.md`
- **Migration Guide:** `.agent/analysis/component-import-migration.md`

---

**Happy Coding! 🚀**
