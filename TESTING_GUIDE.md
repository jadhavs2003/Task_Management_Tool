# 🧪 Quick Testing Guide - Authentication System

## ⚡ Test in 5 Minutes

### Step 1: Ensure MongoDB is Running ✅
```bash
# Check if MongoDB is running
# Local: mongodb://localhost:27017
# Atlas: Use your connection string in .env.local
```

### Step 2: Verify Environment Variables ✅
Make sure `.env.local` exists with:
```env
MONGODB_URI=mongodb://localhost:27017/TASK_MANAGEMENT
JWT_SECRET=your-super-secret-jwt-key
```

### Step 3: Start Development Server ✅
```bash
npm run dev
```
Server should be running at: `http://localhost:3000`

---

## 🔐 Test Scenarios

### ✅ Test 1: Admin Login

1. **Navigate to:** `http://localhost:3000/login`

2. **Enter credentials:**
   ```
   Email: admin@gmail.com
   Password: admin@2025
   ```

3. **Click:** "Sign In"

4. **Expected Result:**
   - ✅ Redirects to `/admin/dashboard`
   - ✅ Shows "Admin Dashboard" header
   - ✅ Displays "Welcome back, Admin User"
   - ✅ Shows blue/cyan theme
   - ✅ Role badge shows "ADMIN"

5. **Test Logout:**
   - Click "Logout" button
   - ✅ Redirects to `/login`
   - ✅ Cannot access `/admin/dashboard` without re-login

---

### ✅ Test 2: Employee Registration

1. **Navigate to:** `http://localhost:3000/register`

2. **Fill the form:**
   ```
   First Name: Test
   Last Name: Employee
   Email: test@example.com
   Password: test123
   Confirm Password: test123
   Mobile: 1234567890
   ```

3. **Click:** "Register"

4. **Expected Result:**
   - ✅ Shows "Registration successful!" message
   - ✅ Redirects to `/login` after 2 seconds
   - ✅ User saved in MongoDB with role='employee'

5. **Verify in Database:**
   ```javascript
   // MongoDB Compass or shell
   use TASK_MANAGEMENT
   db.users.find({ email: "test@example.com" }).pretty()
   
   // Should show:
   {
     firstName: "Test",
     lastName: "Employee",
     email: "test@example.com",
     password: "$2a$10$...",  // Hashed
     role: "employee",
     ...
   }
   ```

---

### ✅ Test 3: Employee Login

1. **Navigate to:** `http://localhost:3000/login`

2. **Enter credentials:**
   ```
   Email: test@example.com
   Password: test123
   ```

3. **Click:** "Sign In"

4. **Expected Result:**
   - ✅ Redirects to `/employee/dashboard`
   - ✅ Shows "Employee Dashboard" header
   - ✅ Displays "Welcome back, Test Employee"
   - ✅ Shows green/teal theme
   - ✅ Role badge shows "EMPLOYEE"

5. **Test Logout:**
   - Click "Logout" button
   - ✅ Redirects to `/login`
   - ✅ Cannot access `/employee/dashboard` without re-login

---

### ✅ Test 4: Role-Based Access Control

**Test Admin Access:**
1. Login as admin (admin@gmail.com / admin@2025)
2. Try to visit: `http://localhost:3000/employee/dashboard`
3. ✅ Should redirect to `/login` (access denied)

**Test Employee Access:**
1. Login as employee (test@example.com / test123)
2. Try to visit: `http://localhost:3000/admin/dashboard`
3. ✅ Should redirect to `/login` (access denied)

**Test Unauthenticated Access:**
1. Logout or open incognito window
2. Try to visit: `http://localhost:3000/admin/dashboard`
3. ✅ Should redirect to `/login`
4. Try to visit: `http://localhost:3000/employee/dashboard`
5. ✅ Should redirect to `/login`

---

### ✅ Test 5: Error Handling

**Invalid Admin Password:**
```
Email: admin@gmail.com
Password: wrongpassword
Result: ❌ "Invalid admin credentials"
```

**Invalid Employee Credentials:**
```
Email: test@example.com
Password: wrongpassword
Result: ❌ "Invalid email or password"
```

**Non-existent Email:**
```
Email: notexist@example.com
Password: anything
Result: ❌ "Invalid email or password"
```

**Duplicate Registration:**
```
Email: test@example.com (already registered)
Result: ❌ "User with this email already exists"
```

**Password Mismatch:**
```
Password: test123
Confirm Password: test456
Result: ❌ "Passwords do not match"
```

---

## 🎯 Quick Verification Checklist

### Registration Flow
- [ ] Can access `/register` page
- [ ] Form validates required fields
- [ ] Password confirmation works
- [ ] Success message appears
- [ ] Redirects to login after success
- [ ] User saved in MongoDB
- [ ] Password is hashed
- [ ] Role is set to 'employee'

### Admin Login Flow
- [ ] Can access `/login` page
- [ ] Admin credentials work (admin@gmail.com / admin@2025)
- [ ] Redirects to `/admin/dashboard`
- [ ] Dashboard shows admin info
- [ ] Blue/cyan theme visible
- [ ] Logout button works
- [ ] Cannot access employee dashboard

### Employee Login Flow
- [ ] Registered employee can login
- [ ] Redirects to `/employee/dashboard`
- [ ] Dashboard shows employee info
- [ ] Green/teal theme visible
- [ ] Logout button works
- [ ] Cannot access admin dashboard

### Security
- [ ] Passwords are hashed in database
- [ ] JWT token is set in cookie
- [ ] Cookie is HTTP-only
- [ ] Protected routes redirect when not authenticated
- [ ] Role-based access is enforced
- [ ] Logout clears authentication

---

## 🐛 Troubleshooting

### "MongoDB connection error"
**Solution:**
- Ensure MongoDB is running
- Check MONGODB_URI in .env.local
- Test connection: `mongosh mongodb://localhost:27017`

### "Invalid or expired token"
**Solution:**
- Clear browser cookies
- Logout and login again
- Check JWT_SECRET in .env.local

### "User already exists"
**Solution:**
- Use a different email
- Or delete existing user from MongoDB:
  ```javascript
  db.users.deleteOne({ email: "test@example.com" })
  ```

### Page not loading
**Solution:**
- Check if dev server is running
- Restart: `npm run dev`
- Check browser console for errors (F12)

### Redirect loop
**Solution:**
- Clear browser cache and cookies
- Check auth verification API is working
- Verify JWT token is being set correctly

---

## 📊 Expected Console Output

### Successful Admin Login:
```
✅ Using cached MongoDB connection (or)
🔄 Connecting to MongoDB...
✅ MongoDB connected successfully
```

### Successful Employee Login:
```
✅ Using cached MongoDB connection
```

### Successful Registration:
```
🔄 Connecting to MongoDB...
✅ MongoDB connected successfully
```

---

## 🎉 Success Criteria

All tests pass when:

1. ✅ Admin can login and access admin dashboard
2. ✅ Employee can register, login, and access employee dashboard
3. ✅ Role-based access is enforced
4. ✅ Logout works for both roles
5. ✅ Protected routes redirect unauthenticated users
6. ✅ Passwords are hashed in database
7. ✅ JWT tokens are working correctly
8. ✅ Error messages are displayed appropriately

---

## 🚀 Next Steps After Testing

If all tests pass:
1. ✅ System is ready for development
2. Consider adding more features:
   - Password reset functionality
   - Email verification
   - User profile editing
   - Task management features
   - Admin user management panel

---

**Happy Testing! 🎉**

If you encounter any issues, check:
1. Browser console (F12)
2. Terminal/server logs
3. MongoDB connection
4. Environment variables
