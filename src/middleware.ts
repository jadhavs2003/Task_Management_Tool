import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';

// Define public routes that don't require authentication
const publicRoutes = ['/', '/login', '/register', '/about', '/features', '/contact'];

// Define role-based route access
const roleRoutes = {
    admin: ['/admin'],
    employee: ['/employee'],
};

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Get token from cookie
    const token = request.cookies.get('auth-token')?.value;

    // Check if route is public
    const isPublicRoute = publicRoutes.some((route) => pathname === route);

    // Allow public routes without authentication
    if (isPublicRoute) {
        // If user is already authenticated and tries to access login/register, redirect to dashboard
        if ((pathname === '/login' || pathname === '/register') && token) {
            const payload = verifyToken(token);
            if (payload) {
                const dashboardUrl = payload.role === 'admin'
                    ? '/admin/dashboard'
                    : '/employee/dashboard';
                return NextResponse.redirect(new URL(dashboardUrl, request.url));
            }
        }
        return NextResponse.next();
    }

    // Check if route requires authentication
    const isProtectedRoute = pathname.startsWith('/admin') || pathname.startsWith('/employee');

    if (isProtectedRoute) {
        // No token - redirect to login
        if (!token) {
            const loginUrl = new URL('/login', request.url);
            loginUrl.searchParams.set('redirect', pathname);
            return NextResponse.redirect(loginUrl);
        }

        // Verify token
        const payload = verifyToken(token);

        // Invalid token - redirect to login
        if (!payload) {
            const loginUrl = new URL('/login', request.url);
            loginUrl.searchParams.set('redirect', pathname);
            const response = NextResponse.redirect(loginUrl);
            response.cookies.delete('auth-token');
            return response;
        }

        // Check role-based access
        if (pathname.startsWith('/admin') && payload.role !== 'admin') {
            // Non-admin trying to access admin routes
            return NextResponse.redirect(new URL('/employee/dashboard', request.url));
        }

        if (pathname.startsWith('/employee') && payload.role === 'admin') {
            // Admin trying to access employee routes - allow or redirect to admin dashboard
            // For now, we'll redirect admin to their dashboard
            return NextResponse.redirect(new URL('/admin/dashboard', request.url));
        }
    }

    return NextResponse.next();
}

// Configure which routes use this middleware
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
