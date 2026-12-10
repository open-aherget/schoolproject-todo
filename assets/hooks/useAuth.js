import { useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/authApi';

/**
 * Manages authentication state, initial session verification, and global 401 reactions.
 *
 * @returns {{
 *   user: {id: number, email: string, roles: string[]}|null,
 *   isCheckingAuth: boolean,
 *   isSubmitting: boolean,
 *   authError: string|null,
 *   login: (email: string, password: string) => Promise<void>,
 *   logout: () => Promise<void>
 * }}
 */
export function useAuth() {
    const [user, setUser] = useState(null);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [authError, setAuthError] = useState(null);

    useEffect(() => {
        let isMounted = true;

        /**
         * Verifies whether an active backend session exists on initial mount.
         */
        async function initializeSession() {
            try {
                const currentUser = await authApi.fetchCurrentUser();
                if (isMounted) {
                    setUser(currentUser);
                }
            } catch (error) {
                if (isMounted) {
                    setUser(null);
                    setAuthError(error.message);
                }
            } finally {
                if (isMounted) {
                    setIsCheckingAuth(false);
                }
            }
        }

        void initializeSession();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        /**
         * Resets authentication state when ApiClient reports an HTTP 401 response.
         */
        function handleUnauthorized() {
            setUser(null);
            setAuthError('Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.');
        }

        window.addEventListener('app:auth-unauthorized', handleUnauthorized);

        return () => {
            window.removeEventListener('app:auth-unauthorized', handleUnauthorized);
        };
    }, []);

    /**
     * Authenticates the user with credentials and stores the returned user profile.
     *
     * @param {string} email
     * @param {string} password
     */
    const login = useCallback(async (email, password) => {
        setIsSubmitting(true);
        setAuthError(null);

        try {
            const authenticatedUser = await authApi.login(email, password);
            setUser(authenticatedUser);
        } catch (error) {
            setAuthError(error.message || 'Anmeldung fehlgeschlagen.');
        } finally {
            setIsSubmitting(false);
        }
    }, []);

    /**
     * Ends the backend session and clears local authentication state.
     */
    const logout = useCallback(async () => {
        try {
            await authApi.logout();
        } finally {
            setUser(null);
            setAuthError(null);
        }
    }, []);

    return {
        user,
        isCheckingAuth,
        isSubmitting,
        authError,
        login,
        logout,
    };
}
