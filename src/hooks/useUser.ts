import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export interface User {
    userId: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
}

export function useUser(redirectTo: string = '/login', redirectIfFound: boolean = false) {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verifyAuth = async () => {
            try {
                const response = await fetch('/api/auth/verify');
                const data = await response.json();

                if (!data.success) {
                    if (!redirectIfFound) {
                        router.push(redirectTo);
                    }
                    setLoading(false);
                    return;
                }

                if (redirectIfFound && data.success) {
                    router.push(redirectTo);
                    return;
                }

                setUser(data.user);
            } catch (error) {
                console.error('Auth verification error:', error);
                if (!redirectIfFound) {
                    router.push(redirectTo);
                }
            } finally {
                setLoading(false);
            }
        };

        verifyAuth();
    }, [redirectTo, redirectIfFound, router]);

    return { user, loading };
}
