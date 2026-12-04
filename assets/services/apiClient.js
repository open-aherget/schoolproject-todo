/**
 * Central HTTP client service featuring request timeout, error logging, and global event dispatching.
 */
export class ApiClient {
    /**
     * @param {number} timeoutMs
     * @param {string} baseUrl
     */
    constructor(timeoutMs = 8000, baseUrl = '') {
        this.timeoutMs = timeoutMs;
        this.baseUrl = baseUrl;
    }

    /**
     * Executes HTTP requests with timeout control and error dispatching.
     *
     * @param {string} endpoint
     * @param {Object} options
     * @returns {Promise<any>}
     */
    async request(endpoint, options = {}) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

        const defaultHeaders = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        };

        const config = {
            ...options,
            signal: controller.signal,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            },
        };

        let response;

        try {
            response = await fetch(`${this.baseUrl}${endpoint}`, config);
        } catch (error) {
            if (error.name === 'AbortError') {
                const timeoutMessage = `Zeitüberschreitung der Anfrage nach ${this.timeoutMs}ms.`;
                this.handleError(timeoutMessage, 408);
                throw new Error(timeoutMessage);
            }

            this.handleError(error.message, 500);
            throw error;
        } finally {
            clearTimeout(timeoutId);
        }

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.message || `HTTP Fehler ${response.status}`;
            this.handleError(errorMessage, response.status);

            const error = new Error(errorMessage);
            error.status = response.status;
            error.data = errorData;
            throw error;
        }

        return response.json();
    }

    /**
     * Logs error to console and dispatches custom error event for toast UI.
     *
     * @param {string} message
     * @param {number} status
     */
    handleError(message, status) {
        console.error(`[ApiClient Error ${status}]:`, message);

        window.dispatchEvent(new CustomEvent('app:api-error', {
            detail: { message, status }
        }));
    }

    /**
     * Sends a GET request.
     *
     * @param {string} endpoint
     * @param {Object} headers
     * @returns {Promise<any>}
     */
    async get(endpoint, headers = {}) {
        return this.request(endpoint, {
            method: 'GET',
            headers,
        });
    }

    /**
     * Sends a POST request.
     *
     * @param {string} endpoint
     * @param {Object} data
     * @param {Object} headers
     * @returns {Promise<any>}
     */
    async post(endpoint, data, headers = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
            headers,
        });
    }

    /**
     * Sends a PATCH request.
     *
     * @param {string} endpoint
     * @param {Object} data
     * @param {Object} headers
     * @returns {Promise<any>}
     */
    async patch(endpoint, data, headers = {}) {
        return this.request(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data),
            headers,
        });
    }

    /**
     * Sends a DELETE request.
     *
     * @param {string} endpoint
     * @param {Object} headers
     * @returns {Promise<any>}
     */
    async delete(endpoint, headers = {}) {
        return this.request(endpoint, {
            method: 'DELETE',
            headers,
        });
    }
}

export const apiClient = new ApiClient(8000);
