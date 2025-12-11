# 🚀 Quick Start Guide - Registration System

## ⚡ TL;DR - Get Started in 3 Steps

### Step 1: Configure MongoDB Connection
Create or update `.env.local` in the project root:

```env
MONGODB_URI=mongodb://localhost:27017/TASK_MANAGEMENT
```

**Using MongoDB Atlas (Cloud)?** Replace with:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/TASK_MANAGEMENT
```

---

### Step 2: Ensure MongoDB is Running

**Option A - Local MongoDB:**
```bash
# Check if MongoDB is running
# Windows: Check Services or run:
mongod --version
```

**Option B - MongoDB Atlas:**
- Already running in the cloud ☁️
- Just use your connection string

---

### Step 3: Test Registration

1. **Open your browser:**
   ```
   http://localhost:3000/register
   ```

2. **Fill the form:**
   - First Name: Test
   - Last Name: User
   - Email: test@example.com
   - Password: test123
   - Confirm Password: test123
   - Mobile: 1234567890

3. **Click Register**
   - ✅ You should see "Registration successful!"
   - ✅ Auto-redirect to login page
   - ✅ User saved in MongoDB

---

## 🔍 Verify It Worked

### Check in MongoDB Compass:
1. Connect to `mongodb://localhost:27017`
2. Find database: `TASK_MANAGEMENT`
3. Find collection: `users`
4. You should see your registered user!

### Check in MongoDB Shell:
```javascript
use TASK_MANAGEMENT
db.users.find().pretty()
```

---

## ❌ Troubleshooting

### "MongoDB connection error"
**Solution:** Make sure MongoDB is running
- Local: Start MongoDB service
- Atlas: Check your connection string

### "User already exists"
**Solution:** Email is already registered
- Use a different email
- Or delete the user from MongoDB

### Form doesn't submit
**Solution:** Check browser console (F12)
- Look for error messages
- Check network tab for API calls

### Page not loading
**Solution:** Restart dev server
```bash
# Stop with Ctrl+C
npm run dev
```

---

## 📋 What's Working Now

✅ **MongoDB Connection** - Fully configured and cached  
✅ **User Schema** - Complete with validation  
✅ **Registration API** - `/api/register` endpoint  
✅ **Registration Form** - Full UI with validation  
✅ **Password Hashing** - Secure with bcrypt  
✅ **Error Handling** - Comprehensive messages  
✅ **Success Flow** - Auto-redirect after registration  

---

## 🎯 Test Different Scenarios

### ✅ Valid Registration
```
Email: john@example.com
Password: password123
Result: ✅ Success
```

### ❌ Duplicate Email
```
Email: john@example.com (already exists)
Result: ❌ "User already exists"
```

### ❌ Password Mismatch
```
Password: password123
Confirm: password456
Result: ❌ "Passwords do not match"
```

### ❌ Short Password
```
Password: 123
Result: ❌ "Password must be at least 6 characters"
```

### ❌ Invalid Email
```
Email: notanemail
Result: ❌ "Please provide a valid email"
```

### ❌ Invalid Mobile
```
Mobile: 123
Result: ❌ "Please provide a valid mobile number"
```

---

## 📊 Database Schema Quick Reference

```javascript
{
  firstName: "John",           // Required, 2-50 chars
  middleName: "M",            // Optional
  lastName: "Doe",            // Required, 2-50 chars
  email: "john@example.com",  // Required, unique, validated
  password: "$2a$10$...",      // Hashed, never plain text
  mobileNumber: "1234567890", // Required, 10-15 digits
  role: "user",               // admin | employee | user
  isActive: true,             // Boolean
  createdAt: "2025-12-11...", // Auto-generated
  updatedAt: "2025-12-11..."  // Auto-generated
}
```

---

## 🎨 API Testing (Optional)

### Using Postman/Thunder Client:

**Endpoint:** `POST http://localhost:3000/api/register`

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@example.com",
  "password": "password123",
  "confirmPassword": "password123",
  "mobileNumber": "9876543210"
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "...",
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane@example.com",
    "mobileNumber": "9876543210",
    "role": "user",
    "createdAt": "..."
  }
}
```

---

## 📚 Documentation Files

- **`MONGODB_SETUP.md`** - Complete setup guide
- **`IMPLEMENTATION_SUMMARY.md`** - Technical details
- **`QUICK_START.md`** - This file (quick reference)

---

## ✨ You're All Set!

Your registration system is **fully functional** and ready to use!

**Next:** Consider implementing login functionality to complete the auth flow.

---

**Questions?** Check the detailed documentation in `MONGODB_SETUP.md`
