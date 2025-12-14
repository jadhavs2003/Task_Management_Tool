/**
 * Input validation utilities
 */

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    return emailRegex.test(email);
}

/**
 * Validate mobile number format
 */
export function isValidMobileNumber(mobile: string): boolean {
    const mobileRegex = /^[0-9]{10,15}$/;
    return mobileRegex.test(mobile);
}

/**
 * Validate password strength
 */
export function isValidPassword(password: string): {
    isValid: boolean;
    message?: string;
} {
    if (password.length < 6) {
        return {
            isValid: false,
            message: 'Password must be at least 6 characters long',
        };
    }

    return { isValid: true };
}

/**
 * Validate required fields
 */
export function validateRequiredFields(
    data: Record<string, any>,
    requiredFields: string[]
): { isValid: boolean; missingFields?: string[] } {
    const missingFields = requiredFields.filter((field) => !data[field]);

    if (missingFields.length > 0) {
        return {
            isValid: false,
            missingFields,
        };
    }

    return { isValid: true };
}

/**
 * Sanitize string input
 */
export function sanitizeString(input: string): string {
    return input.trim().replace(/[<>]/g, '');
}

/**
 * Validate name (first name, last name)
 */
export function isValidName(name: string): {
    isValid: boolean;
    message?: string;
} {
    if (name.length < 2) {
        return {
            isValid: false,
            message: 'Name must be at least 2 characters long',
        };
    }

    if (name.length > 50) {
        return {
            isValid: false,
            message: 'Name cannot exceed 50 characters',
        };
    }

    return { isValid: true };
}
