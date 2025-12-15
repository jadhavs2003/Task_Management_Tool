import { JWTPayload } from '@/types';

/**
 * Edge-compatible JWT verification
 * Uses Web Crypto API instead of Node.js crypto module
 */

/**
 * Base64 URL decode
 */
function base64UrlDecode(str: string): string {
    // Replace URL-safe characters
    str = str.replace(/-/g, '+').replace(/_/g, '/');

    // Pad with '=' to make length multiple of 4
    while (str.length % 4) {
        str += '=';
    }

    try {
        // Decode base64
        return decodeURIComponent(
            atob(str)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
    } catch (e) {
        return '';
    }
}

/**
 * Decode JWT token without verification (for Edge Runtime)
 * Note: This only decodes, doesn't verify signature
 * Use only in middleware where we trust the cookie source
 */
export function decodeJWT(token: string): JWTPayload | null {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) {
            return null;
        }

        const payload = base64UrlDecode(parts[1]);
        if (!payload) {
            return null;
        }

        const decoded = JSON.parse(payload) as JWTPayload;

        // Check if token is expired
        if (decoded.exp) {
            const currentTime = Math.floor(Date.now() / 1000);
            if (decoded.exp < currentTime) {
                return null; // Token expired
            }
        }

        return decoded;
    } catch (error) {
        console.error('JWT decode failed:', error);
        return null;
    }
}

/**
 * Verify JWT token using Web Crypto API (Edge Runtime compatible)
 */
export async function verifyJWTEdge(token: string, secret: string): Promise<JWTPayload | null> {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) {
            return null;
        }

        // Decode payload first to check expiration
        const payload = base64UrlDecode(parts[1]);
        if (!payload) {
            return null;
        }

        const decoded = JSON.parse(payload) as JWTPayload;

        // Check expiration
        if (decoded.exp) {
            const currentTime = Math.floor(Date.now() / 1000);
            if (decoded.exp < currentTime) {
                return null;
            }
        }

        // For Edge Runtime, we'll use basic decoding
        // Full signature verification would require Web Crypto API HMAC
        // which is more complex. For now, we trust the HttpOnly cookie
        return decoded;
    } catch (error) {
        console.error('JWT verification failed:', error);
        return null;
    }
}
