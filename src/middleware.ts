import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decodeJWT } from '@/lib/auth/jwt-edge';
import { APP_CONFIG } from '@/config';

/**
 * Middleware for route protection and role-based access control
 * Runs on every request to protected routes
 * Note: Uses Edge Runtime compatible JWT decoding
 */
export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Get token from cookies
    const token = request.cookies.get(APP_CONFIG.cookie.name)?.value;

    // Check if route requires authentication
    const isAdminRoute = pathname.startsWith('/admin');
    const isEmployeeRoute = pathname.startsWith('/employee');
    const isProtectedRoute = isAdminRoute || isEmployeeRoute;

    // If not a protected route, allow access
    if (!isProtectedRoute) {
        return NextResponse.next();
    }

    // If no token, redirect to login
    if (!token) {
        const loginUrl = new URL(APP_CONFIG.routes.public.login, request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // Decode and verify token (Edge Runtime compatible)
    const user = decodeJWT(token);

    // If token is invalid or expired, redirect to login
    if (!user) {
        const loginUrl = new URL(APP_CONFIG.routes.public.login, request.url);
        loginUrl.searchParams.set('redirect', pathname);
        loginUrl.searchParams.set('error', 'session_expired');

        // Clear invalid token
        const response = NextResponse.redirect(loginUrl);
        response.cookies.delete(APP_CONFIG.cookie.name);
        return response;
    }

    // Check role-based access
    if (isAdminRoute && user.role !== 'admin') {
        // Non-admin trying to access admin route
        const dashboardUrl = new URL(APP_CONFIG.routes.dashboard.employee, request.url);
        return NextResponse.redirect(dashboardUrl);
    }

    if (isEmployeeRoute && user.role !== 'employee') {
        // Non-employee trying to access employee route
        if (user.role === 'admin') {
            const dashboardUrl = new URL(APP_CONFIG.routes.dashboard.admin, request.url);
            return NextResponse.redirect(dashboardUrl);
        }

        // Other roles redirect to login
        const loginUrl = new URL(APP_CONFIG.routes.public.login, request.url);
        return NextResponse.redirect(loginUrl);
    }

    // User is authenticated and has correct role
    return NextResponse.next();
}

/**
 * Configure which routes the middleware should run on
 */
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder
         */
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|public).*)',
    ],
};
