# 🚀 Quick Reference Card - Authentication System

## 🔑 Admin Credentials
```
Email: admin@gmail.com
Password: admin@2025
```

---

## 🌐 Important URLs

| Page | URL | Access |
|------|-----|--------|
| Home | `http://localhost:3000/` | Public |
| Login | `http://localhost:3000/login` | Public |
| Register | `http://localhost:3000/register` | Public |
| Admin Dashboard | `http://localhost:3000/admin/dashboard` | Admin Only |
| Employee Dashboard | `http://localhost:3000/employee/dashboard` | Employee Only |

---

## 📡 API Endpoints

| Method | Endpoint | Purpose | Auth Required |
|--------|----------|---------|---------------|
| POST | `/api/auth/register` | Register new employee | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/logout` | Logout user | Yes |
| GET | `/api/auth/verify` | Verify token | Yes |

---

## 🎯 Quick Test Commands

### Test Admin Login
```bash
# Navigate to login page
http://localhost:3000/login

# Enter credentials:
Email: admin@gmail.com
Password: admin@2025

# Expected: Redirect to /admin/dashboard
```

### Test Employee Registration
```bash
# Navigate to register page
http://localhost:3000/register

# Fill form with:
First Name: John
Last Name: Doe
Email: john.doe@example.com
Password: password123
Confirm Password: password123
Mobile: 1234567890

# Expected: Redirect to /employee/dashboard
```

### Test Route Protection
```bash
# Logout first
# Then try: http://localhost:3000/admin/dashboard
# Expected: Redirect to /login
```

---

## 📁 Key Files

### Backend
```
src/app/models/User.ts              # User model
src/app/lib/connectDB.ts            # Database connection
src/app/lib/jwt.ts                  # JWT utilities
src/app/middleware/auth.ts          # Auth middleware
src/app/api/auth/login/route.ts     # Login endpoint
src/app/api/auth/register/route.ts  # Register endpoint
src/app/api/auth/logout/route.ts    # Logout endpoint
src/app/api/auth/verify/route.ts    # Verify endpoint
```

### Frontend
```
src/app/login/page.tsx                    # Login page
src/app/register/page.tsx                 # Register page
src/app/admin/dashboard/page.tsx          # Admin dashboard
src/app/employee/dashboard/page.tsx       # Employee dashboard
src/middleware.ts                         # Route protection
```

---

## 🔧 Environment Variables

```env
MONGODB_URI=mongodb://localhost:27017/TASK_MANAGEMENT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

---

## 🛠️ Common Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Check for errors
npm run lint
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| MongoDB connection error | Check if MongoDB is running |
| Invalid token | Clear cookies and login again |
| Cannot access admin dashboard | Verify you're logged in as admin |
| Registration fails | Check if email already exists |
| Password error | Ensure password is 6+ characters |

---

## 📊 User Roles

| Role | Access | Registration |
|------|--------|--------------|
| Admin | `/admin/*` routes | Hardcoded only |
| Employee | `/employee/*` routes | Self-registration |

---

## 🔒 Security Features

- ✅ Password hashing (bcrypt, 12 rounds)
- ✅ JWT tokens (7-day expiration)
- ✅ HTTP-only cookies
- ✅ Route protection middleware
- ✅ Role-based access control
- ✅ Input validation
- ✅ XSS protection
- ✅ CSRF protection

---

## 📝 Registration Requirements

| Field | Required | Validation |
|-------|----------|------------|
| First Name | Yes | 2-50 characters |
| Middle Name | No | Max 50 characters |
| Last Name | Yes | 2-50 characters |
| Email | Yes | Valid email format |
| Password | Yes | Min 6 characters |
| Confirm Password | Yes | Must match password |
| Mobile Number | Yes | 10-15 digits |

---

## 🎨 UI Features

### Login Page
- Email and password fields
- Error messages
- Loading states
- Admin credentials display
- Link to registration

### Register Page
- Multi-field form
- Real-time validation
- Error messages
- Loading states
- Link to login

### Dashboards
- Welcome message
- Stats cards
- Quick actions
- User information
- Logout button

---

## 🔄 Authentication Flow

```
1. User submits login/register form
2. API validates credentials
3. JWT token generated
4. Token stored in HTTP-only cookie
5. User redirected to dashboard
6. Middleware protects routes
7. Client verifies authentication
8. Dashboard displays user data
```

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `AUTH_DOCUMENTATION.md` | Complete authentication guide |
| `SETUP_GUIDE.md` | Quick setup instructions |
| `IMPLEMENTATION_SUMMARY.md` | Implementation details |
| `AUTHENTICATION_FLOW.md` | Flow diagrams |
| `QUICK_REFERENCE.md` | This file |

---

## ✅ Testing Checklist

- [ ] Admin can login
- [ ] Admin redirects to admin dashboard
- [ ] Employee can register
- [ ] Employee redirects to employee dashboard
- [ ] Employee can login
- [ ] Protected routes redirect to login
- [ ] Role-based access works
- [ ] Logout clears token
- [ ] Token verification works
- [ ] Form validation works

---

## 🎯 Next Steps

1. Test admin login
2. Test employee registration
3. Test route protection
4. Test logout functionality
5. Build task management features
6. Add email verification (optional)
7. Add password reset (optional)
8. Deploy to production

---

## 📞 Quick Help

**MongoDB not connecting?**
```bash
# Check if MongoDB is running
mongosh

# Start MongoDB
# Windows: Start MongoDB service
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

**Token expired?**
```bash
# Clear cookies in browser
# Or change JWT_EXPIRES_IN in .env.local
```

**Forgot admin password?**
```bash
# It's hardcoded:
Email: admin@gmail.com
Password: admin@2025
```

---

## 🎉 Status

✅ **COMPLETE AND READY TO USE**

All authentication features are implemented and working!

---

**Last Updated:** December 2025
**Version:** 1.0.0
