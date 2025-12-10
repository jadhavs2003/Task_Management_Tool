# 🔄 Authentication Flow Diagram

## Complete Authentication System Flow

---

## 1️⃣ Registration Flow (Employee)

```
User visits /register
        ↓
Fills registration form
  - First Name
  - Middle Name (optional)
  - Last Name
  - Email
  - Password
  - Confirm Password
  - Mobile Number
        ↓
Submits form
        ↓
Client-side validation
  - All required fields filled?
  - Passwords match?
  - Password length >= 6?
        ↓
POST /api/auth/register
        ↓
Server-side validation
  - Email format valid?
  - Mobile number valid?
  - Email already exists?
        ↓
Create user in MongoDB
  - Hash password (bcrypt)
  - Set role = 'employee'
  - Set isActive = true
        ↓
Generate JWT token
  - userId
  - email
  - role
  - firstName
  - lastName
        ↓
Set HTTP-only cookie
  - token
  - httpOnly: true
  - secure: production
  - maxAge: 7 days
        ↓
Return success response
        ↓
Redirect to /employee/dashboard
```

---

## 2️⃣ Login Flow (Admin)

```
User visits /login
        ↓
Enters credentials
  - Email: admin@gmail.com
  - Password: admin@2025
        ↓
Submits form
        ↓
POST /api/auth/login
        ↓
Check hardcoded admin
  - Email matches?
  - Password matches?
        ↓
Generate JWT token
  - userId: 'admin-hardcoded'
  - email: admin@gmail.com
  - role: 'admin'
  - firstName: 'Admin'
  - lastName: 'User'
        ↓
Set HTTP-only cookie
        ↓
Return success response
        ↓
Redirect to /admin/dashboard
```

---

## 3️⃣ Login Flow (Employee)

```
User visits /login
        ↓
Enters credentials
  - Email: [registered email]
  - Password: [password]
        ↓
Submits form
        ↓
POST /api/auth/login
        ↓
Check hardcoded admin
  - Not admin credentials
        ↓
Connect to MongoDB
        ↓
Find user by email
  - User exists?
  - User is active?
        ↓
Verify password
  - bcrypt.compare()
        ↓
Generate JWT token
  - userId
  - email
  - role: 'employee'
  - firstName
  - lastName
        ↓
Set HTTP-only cookie
        ↓
Return success response
        ↓
Redirect to /employee/dashboard
```

---

## 4️⃣ Route Protection Flow

```
User tries to access /admin/dashboard
        ↓
Next.js Middleware intercepts
        ↓
Check if route is protected
  - /admin/* → Yes
        ↓
Get token from cookies
        ↓
Token exists?
  - No → Redirect to /login
  - Yes → Continue
        ↓
Verify JWT token
  - jwt.verify(token, JWT_SECRET)
        ↓
Token valid?
  - No → Redirect to /login
  - Yes → Continue
        ↓
Check user role
  - Role = 'admin'?
        ↓
Role matches route?
  - Admin accessing /admin/* → Allow
  - Admin accessing /employee/* → Redirect to /admin/dashboard
  - Employee accessing /admin/* → Redirect to /employee/dashboard
  - Employee accessing /employee/* → Allow
        ↓
Allow access to page
        ↓
Page component loads
        ↓
Client-side verification
  - GET /api/auth/verify
        ↓
Verify token again
  - Valid → Show dashboard
  - Invalid → Redirect to /login
```

---

## 5️⃣ Logout Flow

```
User clicks "Logout" button
        ↓
POST /api/auth/logout
        ↓
Clear token cookie
  - Set maxAge: 0
  - Expire immediately
        ↓
Return success response
        ↓
Redirect to /login
        ↓
User is logged out
```

---

## 6️⃣ Token Verification Flow

```
Protected page loads
        ↓
useEffect hook runs
        ↓
GET /api/auth/verify
        ↓
Get token from cookies
        ↓
Token exists?
  - No → Return 401 Unauthorized
  - Yes → Continue
        ↓
Verify JWT token
  - jwt.verify(token, JWT_SECRET)
        ↓
Token valid?
  - No → Return 401 Unauthorized
  - Yes → Continue
        ↓
Return user data
  - userId
  - email
  - role
  - firstName
  - lastName
        ↓
Client receives user data
        ↓
Check user role
  - Matches required role?
        ↓
Role matches?
  - Yes → Show dashboard
  - No → Redirect to correct dashboard
```

---

## 🔐 Security Layers

### Layer 1: Client-Side Validation
```
Form Input
    ↓
JavaScript Validation
  - Required fields
  - Email format
  - Password length
  - Mobile number format
    ↓
Submit to API
```

### Layer 2: Server-Side Validation
```
API Request
    ↓
Input Validation
  - Type checking
  - Format validation
  - Business rules
    ↓
Database Operation
```

### Layer 3: Password Security
```
Plain Password
    ↓
bcrypt.genSalt(12)
    ↓
bcrypt.hash(password, salt)
    ↓
Hashed Password
    ↓
Store in Database
```

### Layer 4: Token Security
```
User Data
    ↓
jwt.sign(payload, JWT_SECRET, expiresIn)
    ↓
JWT Token
    ↓
HTTP-only Cookie
  - httpOnly: true (No JavaScript access)
  - secure: true (HTTPS only in production)
  - sameSite: 'lax' (CSRF protection)
  - maxAge: 7 days
    ↓
Stored in Browser
```

### Layer 5: Route Protection
```
Request to Protected Route
    ↓
Next.js Middleware
    ↓
Token Verification
    ↓
Role Verification
    ↓
Allow/Deny Access
```

---

## 📊 Data Flow

### Registration Data Flow
```
Browser Form
    ↓
{
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  password: "password123",
  mobileNumber: "1234567890"
}
    ↓
API Endpoint
    ↓
Validation
    ↓
Password Hashing
    ↓
MongoDB
{
  _id: ObjectId,
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  password: "$2a$12$...", // Hashed
  mobileNumber: "1234567890",
  role: "employee",
  isActive: true,
  createdAt: Date,
  updatedAt: Date
}
    ↓
JWT Token Generation
    ↓
{
  userId: "ObjectId",
  email: "john@example.com",
  role: "employee",
  firstName: "John",
  lastName: "Doe"
}
    ↓
HTTP-only Cookie
    ↓
Browser
```

### Login Data Flow
```
Browser Form
    ↓
{
  email: "admin@gmail.com",
  password: "admin@2025"
}
    ↓
API Endpoint
    ↓
Hardcoded Check OR Database Query
    ↓
Password Verification
    ↓
JWT Token Generation
    ↓
HTTP-only Cookie
    ↓
Browser
    ↓
Redirect to Dashboard
```

---

## 🎯 Role-Based Access Matrix

| Route | Admin | Employee | Guest |
|-------|-------|----------|-------|
| `/` | ✅ | ✅ | ✅ |
| `/login` | ➡️ Admin Dashboard | ➡️ Employee Dashboard | ✅ |
| `/register` | ➡️ Admin Dashboard | ➡️ Employee Dashboard | ✅ |
| `/admin/dashboard` | ✅ | ❌ → Employee Dashboard | ❌ → Login |
| `/employee/dashboard` | ❌ → Admin Dashboard | ✅ | ❌ → Login |
| `/api/auth/login` | ✅ | ✅ | ✅ |
| `/api/auth/register` | ✅ | ✅ | ✅ |
| `/api/auth/logout` | ✅ | ✅ | ❌ |
| `/api/auth/verify` | ✅ | ✅ | ❌ |

**Legend:**
- ✅ = Allowed
- ❌ = Denied
- ➡️ = Redirected

---

## 🔄 State Management

### Authentication State
```
Initial State:
{
  user: null,
  loading: true,
  authenticated: false
}

After Login:
{
  user: {
    userId: "...",
    email: "...",
    role: "admin" | "employee",
    firstName: "...",
    lastName: "..."
  },
  loading: false,
  authenticated: true
}

After Logout:
{
  user: null,
  loading: false,
  authenticated: false
}
```

---

## 📱 User Journey

### New Employee Journey
```
1. Visit website
2. Click "Get Started" or "Register"
3. Fill registration form
4. Submit form
5. Account created
6. Automatically logged in
7. Redirected to Employee Dashboard
8. Can view tasks, track time, update profile
9. Can logout anytime
```

### Admin Journey
```
1. Visit website
2. Click "Login"
3. Enter admin credentials
   - Email: admin@gmail.com
   - Password: admin@2025
4. Submit form
5. Automatically logged in
6. Redirected to Admin Dashboard
7. Can manage users, tasks, view reports
8. Can logout anytime
```

### Returning User Journey
```
1. Visit website
2. Click "Login"
3. Enter credentials
4. Submit form
5. Logged in
6. Redirected to appropriate dashboard
7. Continue work
8. Logout when done
```

---

## 🛡️ Security Checkpoints

```
User Request
    ↓
[Checkpoint 1] Client-side validation
    ↓
[Checkpoint 2] HTTPS (in production)
    ↓
[Checkpoint 3] Next.js Middleware
    ↓
[Checkpoint 4] API route validation
    ↓
[Checkpoint 5] JWT verification
    ↓
[Checkpoint 6] Role verification
    ↓
[Checkpoint 7] Database query
    ↓
[Checkpoint 8] Password verification
    ↓
[Checkpoint 9] Response validation
    ↓
Secure Response
```

---

**This diagram shows the complete authentication flow from user interaction to secure access.**
