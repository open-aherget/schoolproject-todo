import { apiClient } from './apiClient';

/**
 * Domain-specific API service encapsulating all todo backend endpoints.
 */
class TodoApi {
    /**
     * Initializes the service with an HTTP client instance.
     *
     * @param {import('./apiClient').ApiClient} [client]
     */
    constructor(client = apiClient) {
        this.client = client;
        this.baseEndpoint = '/api/todos';
    }

    /**
     * Fetches all todo items from the backend.
     *
     * @returns {Promise<Array<{id: number, title: string, completed: boolean}>>}
     */
    async fetchTodos() {
        return this.client.get(this.baseEndpoint);
    }

    /**
     * Creates a new todo item assigned to a specific todo list.
     *
     * @param {string} title
     * @param {number} todoListId
     * @returns {Promise<{id: number, title: string, completed: boolean}>}
     */
    async createTodo(title, todoListId) {
        return this.client.post(this.baseEndpoint, { title, todoListId });
    }

    /**
     * Updates the completion status of an existing todo item.
     *
     * @param {number} id
     * @param {boolean} completed
     * @returns {Promise<{id: number, title: string, completed: boolean}>}
     */
    async updateTodoStatus(id, completed) {
        return this.client.patch(`${this.baseEndpoint}/${id}`, { completed });
    }

    /**
     * Permanently deletes an existing todo item.
     *
     * @param {number} id
     * @returns {Promise<{message: string}>}
     */
    async deleteTodo(id) {
        return this.client.delete(`${this.baseEndpoint}/${id}`);
    }
}

export const todoApi = new TodoApi();
