import { apiClient } from './apiClient';

/**
 * Domain-specific API service encapsulating authentication endpoints.
 */
class AuthApi {
    /**
     * Initializes the service with an HTTP client instance.
     *
     * @param {import('./apiClient').ApiClient} [client]
     */
    constructor(client = apiClient) {
        this.client = client;
    }

    /**
     * Fetches the currently authenticated user or returns null if no session is active.
     *
     * @returns {Promise<{id: number, email: string, roles: string[]}|null>}
     */
    async fetchCurrentUser() {
        try {
            return await this.client.get('/api/me', {}, {
                suppressErrorToast: true,
                suppressUnauthorizedEvent: true,
            });
        } catch (error) {
            if (error.status === 401) {
                return null;
            }

            throw error;
        }
    }

    /**
     * Authenticates a user via Symfony JSON_login and starts a session cookie.
     *
     * @param {string} email
     * @param {string} password
     * @returns {Promise<{id: number, email: string, roles: string[]}>}
     */
    async login(email, password) {
        return this.client.post('/api/login', { email, password }, {}, {
            suppressErrorToast: true,
            suppressUnauthorizedEvent: true,
        });
    }

    /**
     * Terminates the active user session on the backend.
     *
     * @returns {Promise<{message: string}>}
     */
    async logout() {
        return this.client.post('/api/logout');
    }
}

export const authApi = new AuthApi();
