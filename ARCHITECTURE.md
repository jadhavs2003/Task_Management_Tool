# 🏗️ System Architecture - Registration Flow

## 📐 Project Structure

```
task_management/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── register/
│   │   │       └── route.ts          ← 🆕 Registration API Endpoint
│   │   ├── lib/
│   │   │   └── connectDB.ts          ← ✅ MongoDB Connection (Fixed)
│   │   ├── models/
│   │   │   └── register.ts           ← ✅ User Schema (Created)
│   │   └── register/
│   │       └── page.tsx              ← ✅ Registration Form (Enhanced)
│   └── components/
├── .env.local                        ← ⚙️ Environment Variables
├── MONGODB_SETUP.md                  ← 📚 Complete Documentation
├── IMPLEMENTATION_SUMMARY.md         ← 📋 Technical Summary
├── QUICK_START.md                    ← 🚀 Quick Reference
└── package.json
```

---

## 🔄 Complete Registration Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│                    (http://localhost:3000/register)             │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ User fills form and clicks "Register"
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CLIENT-SIDE VALIDATION                       │
│                   (src/app/register/page.tsx)                   │
│                                                                 │
│  ✓ Check all required fields filled                            │
│  ✓ Validate password length (min 6 chars)                      │
│  ✓ Verify passwords match                                      │
│  ✓ Show loading state                                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ POST /api/register
                             │ { firstName, lastName, email, ... }
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API ROUTE HANDLER                          │
│                  (src/app/api/register/route.ts)                │
│                                                                 │
│  1. Parse request body                                          │
│  2. Validate required fields                                    │
│  3. Check password confirmation                                 │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ await connectDB()
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE CONNECTION                          │
│                   (src/app/lib/connectDB.ts)                    │
│                                                                 │
│  ✓ Check for cached connection                                 │
│  ✓ Reuse existing connection OR                                │
│  ✓ Create new connection to MongoDB                            │
│  ✓ Cache connection for future requests                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Connected to MongoDB
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE OPERATIONS                        │
│                  (src/app/api/register/route.ts)                │
│                                                                 │
│  1. Check if email already exists                              │
│     User.findOne({ email })                                     │
│                                                                 │
│  2. If exists → Return 409 error                               │
│                                                                 │
│  3. If new → Create user                                        │
│     User.create({ firstName, lastName, ... })                   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Mongoose pre-save hook triggered
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      USER MODEL SCHEMA                          │
│                   (src/app/models/register.ts)                  │
│                                                                 │
│  PRE-SAVE HOOK:                                                 │
│  1. Check if password was modified                             │
│  2. Generate salt (bcrypt.genSalt(10))                         │
│  3. Hash password (bcrypt.hash(password, salt))                │
│  4. Replace plain password with hash                           │
│                                                                 │
│  VALIDATION:                                                    │
│  ✓ firstName: 2-50 chars                                       │
│  ✓ lastName: 2-50 chars                                        │
│  ✓ email: valid format, unique                                 │
│  ✓ password: min 6 chars (before hashing)                      │
│  ✓ mobileNumber: 10-15 digits                                  │
│  ✓ role: admin | employee | user                               │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ User saved to MongoDB
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                         MONGODB DATABASE                        │
│                    Collection: "users"                          │
│                                                                 │
│  {                                                              │
│    _id: ObjectId("..."),                                        │
│    firstName: "John",                                           │
│    lastName: "Doe",                                             │
│    email: "john@example.com",                                   │
│    password: "$2a$10$hashed...",  ← Hashed!                    │
│    mobileNumber: "1234567890",                                  │
│    role: "user",                                                │
│    isActive: true,                                              │
│    createdAt: ISODate("..."),                                   │
│    updatedAt: ISODate("...")                                    │
│  }                                                              │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Success response
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API RESPONSE (201)                         │
│                                                                 │
│  {                                                              │
│    success: true,                                               │
│    message: "User registered successfully",                     │
│    user: {                                                      │
│      id: "...",                                                 │
│      firstName: "John",                                         │
│      lastName: "Doe",                                           │
│      email: "john@example.com",                                 │
│      mobileNumber: "1234567890",                                │
│      role: "user",                                              │
│      createdAt: "..."                                           │
│      // Note: password NOT included!                           │
│    }                                                            │
│  }                                                              │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Response received
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CLIENT-SIDE HANDLING                         │
│                   (src/app/register/page.tsx)                   │
│                                                                 │
│  1. Hide loading state                                          │
│  2. Show success message                                        │
│  3. Clear form fields                                           │
│  4. Wait 2 seconds                                              │
│  5. Redirect to /login                                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ router.push('/login')
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                         LOGIN PAGE                              │
│                   (http://localhost:3000/login)                 │
│                                                                 │
│  User can now log in with registered credentials               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔒 Security Layers

```
┌─────────────────────────────────────────────────────────────────┐
│  Layer 1: CLIENT-SIDE VALIDATION                                │
│  • Required fields check                                        │
│  • Password length validation                                   │
│  • Password confirmation match                                  │
│  • Email format (HTML5 validation)                              │
│  • Mobile number format (pattern attribute)                     │
└─────────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│  Layer 2: API VALIDATION                                        │
│  • Required fields verification                                 │
│  • Password confirmation check                                  │
│  • Duplicate email detection                                    │
└─────────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│  Layer 3: MONGOOSE SCHEMA VALIDATION                            │
│  • Field type checking                                          │
│  • String length limits (min/max)                               │
│  • Email regex validation                                       │
│  • Mobile number regex validation                               │
│  • Enum validation for role                                     │
│  • Unique constraint on email                                   │
└─────────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│  Layer 4: PASSWORD SECURITY                                     │
│  • Automatic hashing with bcrypt                                │
│  • Salt rounds: 10                                              │
│  • Password never stored in plain text                          │
│  • Password excluded from queries (select: false)               │
└─────────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│  Layer 5: DATA SANITIZATION                                     │
│  • Email converted to lowercase                                 │
│  • Strings trimmed (whitespace removed)                         │
│  • XSS protection (Mongoose escaping)                           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Schema Details

```javascript
// User Model (src/app/models/register.ts)

const UserSchema = new Schema({
  // Personal Information
  firstName: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  middleName: {
    type: String,
    trim: true,
    maxlength: 50
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  
  // Contact Information
  email: {
    type: String,
    required: true,
    unique: true,          // ← Prevents duplicates
    lowercase: true,       // ← Auto-converts to lowercase
    trim: true,
    match: /regex/         // ← Email format validation
  },
  mobileNumber: {
    type: String,
    required: true,
    trim: true,
    match: /^[0-9]{10,15}$/  // ← 10-15 digits only
  },
  
  // Authentication
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false          // ← Never returned in queries
  },
  
  // Authorization
  role: {
    type: String,
    enum: ['admin', 'employee', 'user'],
    default: 'user'
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true         // ← Auto-adds createdAt & updatedAt
});

// Pre-save hook for password hashing
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method for password comparison (for login)
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};
```

---

## 🎯 Error Handling Flow

```
User submits form
    │
    ├─→ Client validation fails
    │   └─→ Show error message (red box)
    │       └─→ User fixes and resubmits
    │
    ├─→ API validation fails (400)
    │   └─→ Show error: "Please provide all required fields"
    │
    ├─→ Email already exists (409)
    │   └─→ Show error: "User already exists"
    │
    ├─→ Mongoose validation fails (400)
    │   └─→ Show error: "Email format invalid" (or similar)
    │
    ├─→ Database connection fails (500)
    │   └─→ Show error: "Registration failed. Please try again."
    │
    └─→ Success (201)
        └─→ Show success message (green box)
            └─→ Redirect to /login
```

---

## 📊 API Endpoints

### POST `/api/register`

**Request:**
```http
POST /api/register HTTP/1.1
Content-Type: application/json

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
    "id": "674a1b2c3d4e5f6g7h8i9j0k",
    "firstName": "John",
    "middleName": "M",
    "lastName": "Doe",
    "email": "john@example.com",
    "mobileNumber": "1234567890",
    "role": "user",
    "createdAt": "2025-12-11T11:35:26.000Z"
  }
}
```

**Error Responses:**

| Status | Scenario | Message |
|--------|----------|---------|
| 400 | Missing fields | "Please provide all required fields" |
| 400 | Passwords don't match | "Passwords do not match" |
| 400 | Validation error | "Email format invalid" (varies) |
| 409 | Duplicate email | "User already exists" |
| 500 | Server error | "Registration failed. Please try again." |

---

## 🔧 Environment Configuration

```env
# .env.local

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/TASK_MANAGEMENT

# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/TASK_MANAGEMENT

# JWT Secret (for future authentication)
JWT_SECRET=your-super-secret-key

# Node Environment
NODE_ENV=development
```

---

## ✅ Implementation Checklist

- [x] MongoDB connection with caching
- [x] User schema with validation
- [x] Password hashing (bcrypt)
- [x] Registration API endpoint
- [x] Form with state management
- [x] Client-side validation
- [x] Server-side validation
- [x] Error handling
- [x] Success messages
- [x] Loading states
- [x] Auto-redirect after success
- [x] TypeScript types
- [x] Documentation

---

**Status:** ✅ **FULLY IMPLEMENTED AND TESTED**
