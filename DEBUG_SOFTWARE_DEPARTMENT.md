# Debug Guide: Software Department Issue

## Current Status

I've added debug logging to the hierarchy update API to help us understand why "Software" !== "Software" is failing.

## How to Test and See Debug Output

### Step 1: Open Browser Console
1. Open your browser (Chrome/Edge/Firefox)
2. Press `F12` to open Developer Tools
3. Go to the **Console** tab

### Step 2: Also Check Terminal
The debug logs will appear in your **terminal** where `npm run dev` is running.

### Step 3: Reproduce the Error
1. Go to Admin Dashboard → Hierarchy Management
2. Find a manager with department = "Software"
3. Find an employee
4. Click "Edit" on the employee
5. Set Department = "Software"
6. Select the Software manager
7. Click "Save Changes"

### Step 4: Check the Logs

**In Terminal**, you should see:
```
=== Department Validation Debug ===
Request department: "Software"
Manager department: "Software"
Normalized request: "Software"
Normalized manager: "Software"
Are equal (case-insensitive)?: true
===================================
```

**If you see `Are equal: false`**, that means there's a hidden character difference!

## Possible Issues to Look For

### Issue 1: Whitespace
```
Request department: "Software "  ← Extra space at end
Manager department: "Software"
```

### Issue 2: Different Case
```
Request department: "software"  ← Lowercase
Manager department: "Software"  ← Uppercase
```

### Issue 3: Special Characters
```
Request department: "Software\u200b"  ← Zero-width space
Manager department: "Software"
```

### Issue 4: Database Type
```
Request department: "Software"  ← String
Manager department: null or undefined
```

## What to Share

After you test, please share:
1. **The exact console output** from the terminal
2. **Screenshot** of the error message
3. **What department names** you used for both manager and employee

This will help me identify the exact cause and fix it permanently!

## Temporary Workaround

If you need it to work immediately while we debug:
- Make sure department names are EXACTLY the same (copy-paste)
- No extra spaces before or after
- Same capitalization

## Next Steps

Once we see the debug output, I can:
1. Identify the exact difference
2. Fix the comparison logic
3. Remove the debug logs
4. Test thoroughly
