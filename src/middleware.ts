import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './app/lib/jwt';

// Routes that require authentication
const protectedRoutes = ['/admin', '/employee'];

// Routes that are only for unauthenticated users
const authRoutes = ['/login', '/register'];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get('token')?.value;

    // Check if the route is protected
    const isProtectedRoute = protectedRoutes.some((route) =>
        pathname.startsWith(route)
    );

    // Check if the route is an auth route
    const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

    // If it's a protected route
    if (isProtectedRoute) {
        if (!token) {
            // Redirect to login if no token
            const loginUrl = new URL('/login', request.url);
            return NextResponse.redirect(loginUrl);
        }

        // Verify token
        const decoded = verifyToken(token);
        if (!decoded) {
            // Redirect to login if token is invalid
            const loginUrl = new URL('/login', request.url);
            const response = NextResponse.redirect(loginUrl);
            // Clear invalid token
            response.cookies.delete('token');
            return response;
        }

        // Check role-based access
        if (pathname.startsWith('/admin') && decoded.role !== 'admin') {
            // Redirect to employee dashboard if trying to access admin routes
            const employeeUrl = new URL('/employee/dashboard', request.url);
            return NextResponse.redirect(employeeUrl);
        }

        if (pathname.startsWith('/employee') && decoded.role !== 'employee') {
            // Redirect to admin dashboard if trying to access employee routes
            const adminUrl = new URL('/admin/dashboard', request.url);
            return NextResponse.redirect(adminUrl);
        }
    }

    // If it's an auth route and user is already logged in
    if (isAuthRoute && token) {
        const decoded = verifyToken(token);
        if (decoded) {
            // Redirect to appropriate dashboard based on role
            const dashboardUrl =
                decoded.role === 'admin'
                    ? new URL('/admin/dashboard', request.url)
                    : new URL('/employee/dashboard', request.url);
            return NextResponse.redirect(dashboardUrl);
        }
    }

    return NextResponse.next();
}

// Configure which routes should use this middleware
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
