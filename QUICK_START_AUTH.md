# 🚀 Quick Start - Authentication System

## ⚡ Get Started in 3 Steps

### Step 1: Configure Environment
Create `.env.local` in the project root:
```env
MONGODB_URI=mongodb://localhost:27017/TASK_MANAGEMENT
JWT_SECRET=your-super-secret-jwt-key-change-this
```

### Step 2: Ensure MongoDB is Running
- **Local:** Start MongoDB service
- **Atlas:** Use your cloud connection string

### Step 3: Test the System
```bash
# Server should already be running
# Visit: http://localhost:3000/login
```

---

## 🔑 Login Credentials

### **Admin (Fixed Credentials)**
```
Email:    admin@gmail.com
Password: admin@2025
Access:   /admin/dashboard
```

### **Employee (Register First)**
```
1. Go to: http://localhost:3000/register
2. Create account
3. Login at: http://localhost:3000/login
4. Access: /employee/dashboard
```

---

## 🎯 What You Can Do Now

### **As Admin:**
- ✅ Login with fixed credentials
- ✅ Access admin dashboard
- ✅ View admin-only content
- ✅ Logout

### **As Employee:**
- ✅ Register new account
- ✅ Login with credentials
- ✅ Access employee dashboard
- ✅ View employee-only content
- ✅ Logout

---

## 📊 System Features

### **Authentication:**
- ✅ JWT-based authentication
- ✅ HTTP-only secure cookies
- ✅ 7-day session expiration
- ✅ Role-based access control

### **Security:**
- ✅ Password hashing (bcrypt)
- ✅ Protected routes
- ✅ Role verification
- ✅ CSRF protection

### **User Roles:**
- ✅ Admin (fixed credentials)
- ✅ Employee (database-backed)

---

## 🧪 Quick Test

### Test Admin Login:
1. Visit: `http://localhost:3000/login`
2. Enter: `admin@gmail.com` / `admin@2025`
3. ✅ Should redirect to `/admin/dashboard`

### Test Employee Registration:
1. Visit: `http://localhost:3000/register`
2. Fill form and submit
3. ✅ Should redirect to `/login`

### Test Employee Login:
1. Visit: `http://localhost:3000/login`
2. Enter your registered credentials
3. ✅ Should redirect to `/employee/dashboard`

---

## 📁 Key Files

### **Authentication:**
- `src/app/lib/jwt.ts` - JWT utilities
- `src/app/api/auth/login/route.ts` - Login API
- `src/app/api/auth/verify/route.ts` - Verify API
- `src/app/api/auth/logout/route.ts` - Logout API

### **Pages:**
- `src/app/login/page.tsx` - Login form
- `src/app/register/page.tsx` - Registration form
- `src/app/admin/dashboard/page.tsx` - Admin dashboard
- `src/app/employee/dashboard/page.tsx` - Employee dashboard

### **Documentation:**
- `AUTH_SYSTEM.md` - Complete documentation
- `TESTING_GUIDE.md` - Testing instructions
- `IMPLEMENTATION_SUMMARY_AUTH.md` - Implementation details

---

## 🐛 Troubleshooting

### "MongoDB connection error"
- Ensure MongoDB is running
- Check MONGODB_URI in .env.local

### "Invalid credentials"
- Admin: Use `admin@gmail.com` / `admin@2025`
- Employee: Use registered email/password

### "Cannot access dashboard"
- Clear browser cookies
- Login again
- Check if you're using correct role

---

## 📚 Full Documentation

For complete details, see:
- **`AUTH_SYSTEM.md`** - Full authentication documentation
- **`TESTING_GUIDE.md`** - Comprehensive testing guide
- **`IMPLEMENTATION_SUMMARY_AUTH.md`** - Implementation summary

---

## ✅ System Status

**Authentication:** ✅ Fully Implemented  
**Admin Login:** ✅ Working  
**Employee Registration:** ✅ Working  
**Employee Login:** ✅ Working  
**Role-Based Access:** ✅ Working  
**Protected Routes:** ✅ Working  
**JWT Tokens:** ✅ Working  
**Security:** ✅ Implemented  

---

## 🎉 You're All Set!

Your authentication system is **complete and ready to use**!

**Next Steps:**
1. Test admin login
2. Test employee registration
3. Test employee login
4. Verify role-based access
5. Start building your features!

---

**Need Help?** Check the documentation files or test using the TESTING_GUIDE.md

**Happy Coding! 🚀**
