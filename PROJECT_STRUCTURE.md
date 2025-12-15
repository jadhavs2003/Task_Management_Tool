# Task Management Tool - Production-Ready Architecture

## 📁 Project Structure

This project follows industry-standard, scalable, and production-grade architecture principles.

```
task_management/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (public)/                 # Public pages route group
│   │   │   ├── layout.tsx            # Public layout with navbar/footer
│   │   │   ├── page.tsx              # Home page
│   │   │   ├── about/
│   │   │   ├── features/
│   │   │   ├── contact/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/              # Dashboard route group
│   │   │   ├── layout.tsx            # Dashboard shared layout
│   │   │   ├── admin/
│   │   │   │   ├── layout.tsx        # Admin-specific layout
│   │   │   │   └── dashboard/
│   │   │   └── employee/
│   │   │       ├── layout.tsx        # Employee-specific layout
│   │   │       └── dashboard/
│   │   ├── api/                      # API routes (feature-based)
│   │   │   ├── auth/                 # Authentication endpoints
│   │   │   │   ├── login/
│   │   │   │   ├── logout/
│   │   │   │   ├── register/
│   │   │   │   └── verify/
│   │   │   ├── users/                # User management
│   │   │   └── tasks/                # Task management
│   │   ├── layout.tsx                # Root layout
│   │   └── globals.css               # Global styles
│   ├── components/                   # React components
│   │   ├── layout/                   # Layout components
│   │   │   ├── Navbar.tsx
│   │   │   ├── PublicNavbar.tsx
│   │   │   ├── DashboardNavbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── index.ts              # Barrel export
│   │   ├── ui/                       # Reusable UI components
│   │   └── features/                 # Feature-specific components
│   ├── lib/                          # Core utilities and logic
│   │   ├── auth/                     # Authentication utilities
│   │   │   ├── jwt.ts                # JWT token operations
│   │   │   ├── session.ts            # Session management
│   │   │   └── index.ts              # Barrel export
│   │   ├── database/                 # Database utilities
│   │   │   ├── connection.ts         # MongoDB connection
│   │   │   └── index.ts              # Barrel export
│   │   └── utils/                    # Helper functions
│   │       ├── helpers.ts            # General utilities
│   │       └── index.ts              # Barrel export
│   ├── models/                       # Database schemas (Mongoose)
│   │   ├── User.ts                   # User model
│   │   └── index.ts                  # Barrel export
│   ├── types/                        # TypeScript type definitions
│   │   └── index.ts                  # All type definitions
│   ├── config/                       # Configuration files
│   │   └── index.ts                  # Environment and app config
│   └── middleware.ts                 # Route protection middleware
├── public/                           # Static assets
├── .env.local                        # Environment variables
├── package.json
├── tsconfig.json
└── README.md

```

## 🏗️ Architecture Principles

### 1. **Route Groups**
- `(public)`: Public-facing pages (home, about, login, register)
- `(dashboard)`: Protected dashboard pages (admin, employee)
- Route groups don't affect URL structure but provide logical organization

### 2. **Feature-Based API Routes**
- `/api/auth/*`: Authentication endpoints
- `/api/users/*`: User management
- `/api/tasks/*`: Task management

### 3. **Separation of Concerns**
- **lib/**: Core business logic and utilities
- **models/**: Database schemas only
- **types/**: TypeScript type definitions
- **config/**: Environment and app configuration
- **components/**: UI components organized by purpose

### 4. **Centralized Configuration**
- All environment variables in `config/index.ts`
- App constants and routes defined in one place
- Easy to maintain and update

### 5. **Barrel Exports**
- Each major folder has an `index.ts` for clean imports
- Example: `import { User } from '@/models'` instead of `import User from '@/models/User'`

## 🔐 Authentication Flow

### Middleware Protection
The `middleware.ts` file protects all dashboard routes:
- Checks for valid JWT token in cookies
- Verifies user role matches route requirements
- Redirects unauthorized users to login
- Prevents admin/employee route mixing

### JWT Authentication
1. User logs in via `/api/auth/login`
2. Server generates JWT token with user data
3. Token stored in HTTP-only cookie
4. Middleware validates token on protected routes
5. API routes use `requireAuth()` helper

### Role-Based Access
- **Admin**: Access to `/admin/*` routes
- **Employee**: Access to `/employee/*` routes
- Fixed admin credentials: `admin@gmail.com` / `admin@2025`
- Employees register and are stored in MongoDB

## 📦 Import Paths

Thanks to TypeScript path aliases (`@/*`), imports are clean:

```typescript
// Old (before refactor)
import { connectDB } from '../../../app/lib/connectDB';
import User from '../../../app/models/register';

// New (after refactor)
import { connectDB } from '@/lib/database';
import { User } from '@/models';
import { JWTPayload } from '@/types';
import { APP_CONFIG } from '@/config';
```

## 🚀 Getting Started

### Environment Variables
Create `.env.local` with:
```env
MONGODB_URI=mongodb://localhost:27017/TASK_MANAGEMENT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### Development
```bash
npm install
npm run dev
```

### Build for Production
```bash
npm run build
npm start
```

## 🔑 Default Credentials

### Admin
- Email: `admin@gmail.com`
- Password: `admin@2025`

### Employee
- Register at `/register`
- Default role: `employee`

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/register` - Employee registration
- `GET /api/auth/verify` - Verify authentication status

### Users (Admin Only)
- `GET /api/users` - List all users
- `POST /api/users` - Create new user

### Tasks
- `GET /api/tasks` - Get tasks (filtered by role)
- `POST /api/tasks` - Create new task

## 🛠️ Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with HTTP-only cookies
- **Styling**: Tailwind CSS
- **State Management**: React hooks

## 📚 Code Organization Best Practices

1. **Single Responsibility**: Each file has one clear purpose
2. **DRY Principle**: Shared logic in `lib/` utilities
3. **Type Safety**: Comprehensive TypeScript types
4. **Error Handling**: Consistent error responses
5. **Security**: HTTP-only cookies, password hashing, role validation
6. **Scalability**: Easy to add new features and routes

## 🔄 Migration from Old Structure

All imports have been updated to use the new paths:
- ✅ `@/lib/database` instead of `@/app/lib/connectDB`
- ✅ `@/models` instead of `@/app/models/register`
- ✅ `@/lib/auth` instead of `@/app/lib/jwt`
- ✅ `@/config` for all configuration
- ✅ `@/types` for all TypeScript types

## 🎯 Future Enhancements

The structure is ready for:
- Task CRUD operations
- User management dashboard
- Real-time notifications
- File uploads
- Advanced reporting
- Team collaboration features

## 📖 Documentation

- All functions have JSDoc comments
- Type definitions are comprehensive
- API routes include usage documentation
- Configuration is self-documenting

---

**Built with ❤️ for production-ready scalability**
