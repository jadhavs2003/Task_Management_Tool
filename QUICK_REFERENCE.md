# Quick Reference: Admin Seeding

## Run the Seeding Script

```bash
npm run seed:admin
```

## Default Admin Credentials

```
Email:    admin@gmail.com
Password: admin@2025
```

## Custom Credentials (Optional)

### Windows PowerShell:
```powershell
$env:ADMIN_EMAIL="your-email@example.com"
$env:ADMIN_PASSWORD="YourSecurePassword"
npm run seed:admin
```

### Windows CMD:
```cmd
set ADMIN_EMAIL=your-email@example.com
set ADMIN_PASSWORD=YourSecurePassword
npm run seed:admin
```

### Linux/Mac:
```bash
ADMIN_EMAIL="your-email@example.com" ADMIN_PASSWORD="YourSecurePassword" npm run seed:admin
```

## What Changed

✅ Removed hard-coded admin credentials from code  
✅ Admin now stored in database with hashed password  
✅ All users authenticate through database  
✅ Safe to run script multiple times  
✅ No changes to existing authentication flow  

## Files Modified

- `src/config/index.ts` - Removed hard-coded credentials
- `src/app/api/auth/login/route.ts` - Updated to use database auth
- `package.json` - Added seed:admin script
- `scripts/seed-admin.js` - New seeding script

## Important Notes

⚠️ **Change the default password after first login!**  
✅ Script is safe to run multiple times  
✅ Works in both development and production  
✅ No duplicate admin accounts will be created  

## See Also

- `scripts/README.md` - Detailed documentation
- `IMPLEMENTATION_SUMMARY.md` - Complete implementation details
