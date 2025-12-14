# Component Import Migration Guide

## Overview
This guide helps you update component imports after the refactoring.

## Component Location Changes

### Public Layout Components
**Old Location:** `src/components/`  
**New Location:** `src/components/layout/public/`

| Component | Old Import | New Import |
|-----------|------------|------------|
| PublicNavbar | `import PublicNavbar from '@/components/PublicNavbar'` | `import { PublicNavbar } from '@/components/layout/public'` |
| Footer | `import Footer from '@/components/Footer'` | `import { Footer } from '@/components/layout/public'` |

### Dashboard Layout Components
**Old Location:** `src/components/`  
**New Location:** `src/components/layout/dashboard/`

| Component | Old Import | New Import |
|-----------|------------|------------|
| DashboardNavbar | `import DashboardNavbar from '@/components/DashboardNavbar'` | `import { DashboardNavbar } from '@/components/layout/dashboard'` |

### Generic Layout Components
**Old Location:** `src/components/`  
**New Location:** `src/components/layout/`

| Component | Old Import | New Import |
|-----------|------------|------------|
| Navbar | `import Navbar from '@/components/Navbar'` | `import { Navbar } from '@/components/layout'` |

## Alternative Import Methods

You can also import all layout components from a single location:

```typescript
// Import all at once
import { PublicNavbar, Footer, DashboardNavbar, Navbar } from '@/components/layout';
```

## Files That Need Updates

### Public Pages
These files likely use `PublicNavbar` and/or `Footer`:
- `src/app/page.tsx` (Home page)
- `src/app/about/page.tsx`
- `src/app/features/page.tsx`
- `src/app/contact/page.tsx`
- `src/app/login/page.tsx`
- `src/app/register/page.tsx`

**Search for:**
```typescript
import PublicNavbar from '@/components/PublicNavbar';
import Footer from '@/components/Footer';
```

**Replace with:**
```typescript
import { PublicNavbar, Footer } from '@/components/layout/public';
// or
import { PublicNavbar, Footer } from '@/components/layout';
```

### Dashboard Pages
These files likely use `DashboardNavbar`:
- `src/app/admin/dashboard/page.tsx`
- `src/app/employee/dashboard/page.tsx`

**Search for:**
```typescript
import DashboardNavbar from '@/components/DashboardNavbar';
```

**Replace with:**
```typescript
import { DashboardNavbar } from '@/components/layout/dashboard';
// or
import { DashboardNavbar } from '@/components/layout';
```

## Quick Find & Replace

### Using VS Code
1. Press `Ctrl+Shift+H` (Windows) or `Cmd+Shift+H` (Mac)
2. Enable regex mode (click the `.*` button)
3. Use these patterns:

**Pattern 1: PublicNavbar**
- Find: `import PublicNavbar from ['"]@/components/PublicNavbar['"];?`
- Replace: `import { PublicNavbar } from '@/components/layout/public';`

**Pattern 2: Footer**
- Find: `import Footer from ['"]@/components/Footer['"];?`
- Replace: `import { Footer } from '@/components/layout/public';`

**Pattern 3: DashboardNavbar**
- Find: `import DashboardNavbar from ['"]@/components/DashboardNavbar['"];?`
- Replace: `import { DashboardNavbar } from '@/components/layout/dashboard';`

**Pattern 4: Navbar**
- Find: `import Navbar from ['"]@/components/Navbar['"];?`
- Replace: `import { Navbar } from '@/components/layout';`

## Verification

After updating imports, verify:
1. No TypeScript errors in your IDE
2. Application builds successfully: `npm run build`
3. Application runs successfully: `npm run dev`
4. All pages render correctly
5. No console errors in the browser

## Troubleshooting

### Error: "Module not found"
- Check that the component file exists in the new location
- Verify the import path is correct
- Ensure barrel exports (`index.ts`) are in place

### Error: "Cannot find name 'ComponentName'"
- You're using a default import instead of named import
- Change `import ComponentName` to `import { ComponentName }`

### Error: "Module has no exported member"
- Check the barrel export file (`index.ts`)
- Ensure the component is properly exported

## Need Help?
If you encounter issues:
1. Check the file exists in the new location
2. Verify the barrel export includes the component
3. Clear Next.js cache: `rm -rf .next` and rebuild
4. Restart your development server
