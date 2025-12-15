# Quick Reference Guide

## 🚀 Common Commands

```bash
# Development
npm run dev              # Start dev server

# Production
npm run build            # Build for production
npm start                # Start production server

# Linting
npm run lint             # Run ESLint
```

## 📁 Where to Find Things

| What you need | Where to look |
|---------------|---------------|
| **Add a new page** | `src/app/(public)/` or `src/app/(dashboard)/` |
| **Create API endpoint** | `src/app/api/[feature]/route.ts` |
| **Add component** | `src/components/[layout\|ui\|features]/` |
| **Database model** | `src/models/` |
| **Helper function** | `src/lib/utils/helpers.ts` |
| **Type definition** | `src/types/index.ts` |
| **Configuration** | `src/config/index.ts` |
| **Auth logic** | `src/lib/auth/` |

## 🔑 Important File Locations

```
src/
├── middleware.ts                    # Route protection
├── config/index.ts                  # All configuration
├── types/index.ts                   # All TypeScript types
├── lib/auth/jwt.ts                  # JWT operations
├── lib/auth/session.ts              # Session helpers
├── lib/database/connection.ts       # MongoDB connection
├── models/User.ts                   # User model
└── app/api/auth/login/route.ts      # Login endpoint
```

## 🎯 Common Tasks

### Add a New Public Page
1. Create folder in `src/app/(public)/[page-name]/`
2. Add `page.tsx` file
3. Component will automatically use PublicNavbar and Footer

### Add a New API Endpoint
1. Create folder in `src/app/api/[feature]/`
2. Add `route.ts` file
3. Export GET, POST, PUT, DELETE functions

### Add a New Component
1. Create file in appropriate folder:
   - Layout: `src/components/layout/`
   - Reusable UI: `src/components/ui/`
   - Feature-specific: `src/components/features/`
2. Export from `index.ts` in that folder

### Add a New Database Model
1. Create file in `src/models/[ModelName].ts`
2. Define schema and export model
3. Add export to `src/models/index.ts`

### Add a New Type
1. Open `src/types/index.ts`
2. Add your interface or type
3. Export it

## 🔐 Authentication Helpers

```typescript
// In API routes (server-side)
import { requireAuth, requireRole, getCurrentUser } from '@/lib/auth';

// Require any authenticated user
const user = await requireAuth();

// Require specific role
const admin = await requireRole('admin');

// Get current user (returns null if not authenticated)
const user = await getCurrentUser();

// Check if user is admin
const isAdmin = await isAdmin();
```

## 📦 Import Shortcuts

```typescript
// Configuration
import { APP_CONFIG, env } from '@/config';

// Types
import { User, JWTPayload, ApiResponse } from '@/types';

// Database
import { connectDB } from '@/lib/database';

// Models
import { User } from '@/models';

// Auth
import { generateToken, verifyToken, getCurrentUser } from '@/lib/auth';

// Utils
import { formatDate, truncateText } from '@/lib/utils';

// Components
import { PublicNavbar, Footer } from '@/components/layout';
```

## 🛣️ Route Paths

### Public Routes
```
/                    # Home
/about               # About
/features            # Features
/contact             # Contact
/login               # Login
/register            # Register
```

### Protected Routes
```
/admin/dashboard     # Admin dashboard (admin only)
/employee/dashboard  # Employee dashboard (employee only)
```

### API Routes
```
POST   /api/auth/login       # Login
POST   /api/auth/logout      # Logout
POST   /api/auth/register    # Register
GET    /api/auth/verify      # Verify session
GET    /api/users            # List users (admin)
POST   /api/users            # Create user (admin)
GET    /api/tasks            # List tasks
POST   /api/tasks            # Create task
```

## 🔧 Configuration

### Environment Variables (.env.local)
```env
MONGODB_URI=mongodb://localhost:27017/TASK_MANAGEMENT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### Access Configuration
```typescript
import { APP_CONFIG, env } from '@/config';

// Use configuration
const cookieName = APP_CONFIG.cookie.name;
const loginRoute = APP_CONFIG.routes.public.login;
const jwtSecret = env.JWT_SECRET;
```

## 🎨 Component Patterns

### Server Component (default)
```typescript
// src/app/(public)/page.tsx
export default function HomePage() {
  return <div>Home</div>;
}
```

### Client Component
```typescript
// src/components/ui/Button.tsx
'use client';

import { useState } from 'react';

export default function Button() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

### API Route
```typescript
// src/app/api/example/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const user = await requireAuth();
  return NextResponse.json({ success: true, user });
}
```

## 🐛 Debugging Tips

### Check Authentication
```typescript
// In any server component or API route
import { getCurrentUser } from '@/lib/auth';

const user = await getCurrentUser();
console.log('Current user:', user);
```

### Check Database Connection
```typescript
import { connectDB, isConnected } from '@/lib/database';

await connectDB();
console.log('Connected:', isConnected());
```

### Check Environment Variables
```typescript
import { env } from '@/config';

console.log('MongoDB URI:', env.MONGODB_URI);
console.log('JWT Secret:', env.JWT_SECRET ? 'Set' : 'Not set');
```

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `PROJECT_STRUCTURE.md` | Complete architecture documentation |
| `REFACTORING_COMPLETE.md` | Migration guide and checklist |
| `REFACTOR_SUMMARY.md` | Quick summary of changes |
| `STRUCTURE_DIAGRAM.md` | Visual structure diagram |
| `QUICK_REFERENCE.md` | This file - quick reference |

## 🆘 Common Issues

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

### Import Errors
- Check that path starts with `@/`
- Verify file exists
- Check barrel exports in `index.ts` files

### Authentication Not Working
- Check `.env.local` has `JWT_SECRET`
- Verify cookie is being set
- Check middleware is running

### Database Connection Issues
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env.local`
- Verify network connectivity

## 💡 Best Practices

1. **Always use barrel exports** for cleaner imports
2. **Keep components small** and focused
3. **Use TypeScript types** from `@/types`
4. **Centralize configuration** in `@/config`
5. **Use helper functions** from `@/lib/utils`
6. **Protect API routes** with `requireAuth()`
7. **Document your code** with JSDoc comments
8. **Follow the folder structure** for consistency

## 🎓 Learning Resources

- Next.js 15 Docs: https://nextjs.org/docs
- TypeScript: https://www.typescriptlang.org/docs
- MongoDB: https://docs.mongodb.com
- Tailwind CSS: https://tailwindcss.com/docs

---

**Keep this file handy for quick reference!** 📌
