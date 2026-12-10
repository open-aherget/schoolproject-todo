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
     * Executes HTTP requests with timeout control, 401 detection, and error dispatching.
     *
     * @param {string} endpoint
     * @param {Object} options
     * @param {Object} [options.headers]
     * @param {boolean} [options.suppressErrorToast=false]
     * @param {boolean} [options.suppressUnauthorizedEvent=false]
     * @returns {Promise<any>}
     */
    async request(endpoint, options = {}) {
        const {
            headers = {},
            suppressErrorToast = false,
            suppressUnauthorizedEvent = false,
            ...fetchOptions
        } = options;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

        const defaultHeaders = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        };

        const config = {
            ...fetchOptions,
            credentials: 'same-origin',
            signal: controller.signal,
            headers: {
                ...defaultHeaders,
                ...headers,
            },
        };

        let response;

        try {
            response = await fetch(`${this.baseUrl}${endpoint}`, config);
        } catch (error) {
            if (error.name === 'AbortError') {
                const timeoutMessage = `Zeitüberschreitung der Anfrage nach ${this.timeoutMs}ms.`;
                if (!suppressErrorToast) {
                    this.handleError(timeoutMessage, 408);
                }
                throw new Error(timeoutMessage);
            }

            if (!suppressErrorToast) {
                this.handleError(error.message, 500);
            }
            throw error;
        } finally {
            clearTimeout(timeoutId);
        }

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.message || errorData.error || `HTTP Fehler ${response.status}`;

            if (response.status === 401 && !suppressUnauthorizedEvent) {
                this.handleUnauthorized(errorMessage);
            }

            if (!suppressErrorToast) {
                this.handleError(errorMessage, response.status);
            }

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
     * Dispatches a global unauthorized event when the backend responds with HTTP 401.
     *
     * @param {string} message
     */
    handleUnauthorized(message) {
        window.dispatchEvent(new CustomEvent('app:auth-unauthorized', {
            detail: { message }
        }));
    }

    /**
     * Sends a GET request.
     *
     * @param {string} endpoint
     * @param {Object} headers
     * @param {Object} requestOptions
     * @returns {Promise<any>}
     */
    async get(endpoint, headers = {}, requestOptions = {}) {
        return this.request(endpoint, {
            ...requestOptions,
            method: 'GET',
            headers,
        });
    }

    /**
     * Sends a POST request.
     *
     * @param {string} endpoint
     * @param {Object} [data]
     * @param {Object} headers
     * @param {Object} requestOptions
     * @returns {Promise<any>}
     */
    async post(endpoint, data = undefined, headers = {}, requestOptions = {}) {
        return this.request(endpoint, {
            ...requestOptions,
            method: 'POST',
            ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
            headers,
        });
    }

    /**
     * Sends a PATCH request.
     *
     * @param {string} endpoint
     * @param {Object} data
     * @param {Object} headers
     * @param {Object} requestOptions
     * @returns {Promise<any>}
     */
    async patch(endpoint, data, headers = {}, requestOptions = {}) {
        return this.request(endpoint, {
            ...requestOptions,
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
     * @param {Object} requestOptions
     * @returns {Promise<any>}
     */
    async delete(endpoint, headers = {}, requestOptions = {}) {
        return this.request(endpoint, {
            ...requestOptions,
            method: 'DELETE',
            headers,
        });
    }
}

export const apiClient = new ApiClient(8000);
