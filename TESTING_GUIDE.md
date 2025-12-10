# Quick Testing Guide

## 🚀 Testing Your Fixed Authentication System

### Prerequisites
- Ensure MongoDB is running
- Ensure `npm run dev` is running on http://localhost:3000

---

## Test 1: Register a New Employee

1. **Open Registration Page**
   - Navigate to: http://localhost:3000/register

2. **Fill the Form**
   ```
   First Name: John
   Middle Name: (optional)
   Last Name: Doe
   Email: john.doe@example.com
   Mobile Number: 1234567890
   Password: password123
   Confirm Password: password123
   ```

3. **Submit and Verify**
   - Click "Create Account"
   - **Expected**: Automatic redirect to `/employee/dashboard`
   - **Check Console**: Should see "Registration successful" message

4. **Verify in Database**
   ```bash
   # Open MongoDB Compass or mongosh
   # Database: TASK_MANAGEMENT
   # Collection: registers
   # Should see your new registration with hashed password
   ```

---

## Test 2: Login as Employee

1. **Logout** (if logged in)
   - Click logout button on dashboard

2. **Open Login Page**
   - Navigate to: http://localhost:3000/login

3. **Login with Registered Credentials**
   ```
   Email: john.doe@example.com
   Password: password123
   ```

4. **Submit and Verify**
   - Click "Sign in"
   - **Expected**: Redirect to `/employee/dashboard`
   - **Check Console**: Should see "Login successful" message
   - **Check Cookies**: Developer Tools → Application → Cookies → Should see `token` cookie

---

## Test 3: Login as Admin

1. **Logout** (if logged in)

2. **Open Login Page**
   - Navigate to: http://localhost:3000/login

3. **Login with Admin Credentials**
   ```
   Email: admin@gmail.com
   Password: admin@2025
   ```

4. **Submit and Verify**
   - Click "Sign in"
   - **Expected**: Redirect to `/admin/dashboard`
   - **Check Console**: Should see "Login successful" message
   - **Dashboard**: Should show "Admin Dashboard" header

---

## Test 4: Role-Based Access Control

### Test Admin Access
1. **Login as Admin** (admin@gmail.com / admin@2025)
2. **Try to access**: http://localhost:3000/employee/dashboard
3. **Expected**: Redirect to `/admin/dashboard`

### Test Employee Access
1. **Login as Employee** (john.doe@example.com / password123)
2. **Try to access**: http://localhost:3000/admin/dashboard
3. **Expected**: Redirect to `/employee/dashboard`

---

## Test 5: Unauthenticated Access

1. **Logout completely**
2. **Try to access**: http://localhost:3000/admin/dashboard
3. **Expected**: Redirect to `/login`
4. **Try to access**: http://localhost:3000/employee/dashboard
5. **Expected**: Redirect to `/login`

---

## Test 6: Verify Database Collections

### Using MongoDB Compass:
1. Connect to: `mongodb://localhost:27017`
2. Open database: `TASK_MANAGEMENT`
3. Check collections:
   - ✅ `registers` - Should contain new registrations
   - ✅ `users` - May be empty (for backward compatibility)

### Using mongosh:
```bash
mongosh

use TASK_MANAGEMENT

# Check registers collection
db.registers.find().pretty()

# Verify password is hashed
db.registers.findOne({ email: "john.doe@example.com" })
# Password should start with $2b$ (bcrypt hash)
```

---

## Debugging Checklist

### If Registration Fails:
- [ ] Check browser console for errors
- [ ] Verify MongoDB is running
- [ ] Check server terminal for errors
- [ ] Verify all required fields are filled
- [ ] Check email format is valid
- [ ] Ensure password is at least 6 characters

### If Login Fails:
- [ ] Check browser console for errors
- [ ] Verify credentials are correct
- [ ] Check if user exists in `registers` collection
- [ ] Verify MongoDB connection
- [ ] Check server terminal for authentication errors
- [ ] Clear browser cookies and try again

### If Redirect Fails:
- [ ] Check browser console logs
- [ ] Verify cookie is set (Developer Tools → Application → Cookies)
- [ ] Check if token is valid
- [ ] Try hard refresh (Ctrl+Shift+R)
- [ ] Try incognito mode

---

## Expected Console Logs

### During Registration:
```
Attempting registration...
Registration response: { success: true, message: "Registration successful", user: {...} }
Registration successful, redirecting to employee dashboard
```

### During Login:
```
Attempting login with: { email: "john.doe@example.com" }
Login response: { success: true, message: "Login successful", user: {...} }
Login successful, redirecting to: /employee/dashboard
```

---

## Common Issues & Solutions

### Issue: "Email already exists"
**Solution**: Use a different email or delete the existing user from database

### Issue: "Invalid email or password"
**Solution**: 
- Verify email is correct
- Verify password is correct
- Check if user exists in database

### Issue: "MongoDB connection error"
**Solution**:
- Ensure MongoDB is running: `mongod` or start MongoDB service
- Check connection string in `.env.local`
- Verify MongoDB is accessible on port 27017

### Issue: "Redirect not working"
**Solution**:
- Clear browser cache and cookies
- Try incognito mode
- Check browser console for errors
- Verify JWT token is set in cookies

---

## Success Criteria

✅ Can register new employee
✅ Registration data stored in `registers` collection
✅ Password is hashed in database
✅ Can login with registered credentials
✅ Redirected to correct dashboard based on role
✅ Admin can access admin dashboard
✅ Employee can access employee dashboard
✅ Role-based access control works
✅ Unauthenticated users redirected to login
✅ JWT token stored in HTTP-only cookie

---

## Next Steps After Testing

1. **Remove Console Logs** (for production):
   - Remove `console.log()` statements from login and register pages
   - Keep only error logging

2. **Add More Features**:
   - Password reset functionality
   - Email verification
   - Remember me functionality
   - Session timeout

3. **Enhance Security**:
   - Add rate limiting
   - Add CAPTCHA
   - Implement 2FA
   - Add password strength meter

---

**Happy Testing! 🎉**

If you encounter any issues, refer to the FIXES_DOCUMENTATION.md file for detailed troubleshooting steps.
