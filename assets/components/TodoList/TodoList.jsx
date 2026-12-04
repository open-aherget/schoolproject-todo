import React, { useState, useEffect, useCallback } from 'react';
import TodoItem from '../TodoItem/TodoItem';
import TodoInput from '../TodoInput/TodoInput';
import { todoApi } from '../../services/todoApi';
import { usePolling } from '../../hooks/usePolling';
import styles from './TodoList.module.css';

const POLL_INTERVAL_MS = 5000;

/**
 * Container component managing todo state and backend synchronization.
 *
 * @param {Object} props
 * @param {number} [props.todoListId=1]
 */
export default function TodoList({ todoListId = 1 }) {
    const [todos, setTodos] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [busyIds, setBusyIds] = useState([]);

    /**
     * Fetches the latest todo items from the API and updates local state.
     */
    const syncTodos = useCallback(async () => {
        try {
            const data = await todoApi.fetchTodos();
            setTodos(data);
        } catch (error) {
            console.error('Fehler beim Laden der ToDos:', error.message);
        }
    }, []);

    useEffect(() => {
        /**
         * Performs the initial todo load and clears the loading state afterward.
         */
        async function initializeTodos() {
            try {
                await syncTodos();
            } finally {
                setIsLoading(false);
            }
        }

        void initializeTodos();
    }, [syncTodos]);

    /**
     * Synchronizes todos in the background when no local mutation is in progress.
     */
    const pollTodos = async () => {
        if (isAdding || busyIds.length > 0) {
            return;
        }

        await syncTodos();
    };

    usePolling(pollTodos, POLL_INTERVAL_MS);

    /**
     * Sends the inverted completion status to the API and updates state upon confirmation.
     *
     * @param {number} id
     */
    const handleToggle = async (id) => {
        if (busyIds.includes(id)) {
            return;
        }

        const targetTodo = todos.find(todo => todo.id === id);
        if (!targetTodo) {
            return;
        }

        setBusyIds(prevIds => [...prevIds, id]);

        try {
            const updatedTodo = await todoApi.updateTodoStatus(id, !targetTodo.completed);
            setTodos(prevTodos =>
                prevTodos.map(todo => (todo.id === id ? updatedTodo : todo))
            );
        } catch (error) {
            console.error('Fehler beim Aktualisieren des Status:', error.message);
        } finally {
            setBusyIds(prevIds => prevIds.filter(itemId => itemId !== id));
        }
    };

    /**
     * Sends a new todo to the API and appends it to state upon success.
     *
     * @param {string} title
     */
    const handleAddTodo = async (title) => {
        setIsAdding(true);

        try {
            const createdTodo = await todoApi.createTodo(title, todoListId);
            setTodos(prevTodos => [...prevTodos, createdTodo]);
        } catch (error) {
            console.error('Fehler beim Erstellen:', error.message);
        } finally {
            setIsAdding(false);
        }
    };

    /**
     * Requests user confirmation, deletes the todo via the API, and removes it from state.
     *
     * @param {number} id
     */
    const handleDelete = async (id) => {
        if (busyIds.includes(id)) {
            return;
        }

        const confirmed = window.confirm('Möchtest du diesen Eintrag wirklich löschen?');
        if (!confirmed) {
            return;
        }

        setBusyIds(prevIds => [...prevIds, id]);

        try {
            await todoApi.deleteTodo(id);
            setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
        } catch (error) {
            console.error('Fehler beim Löschen:', error.message);
        } finally {
            setBusyIds(prevIds => prevIds.filter(itemId => itemId !== id));
        }
    };

    return (
        <div className={styles.container}>
            <h2 className={styles.header}>CustomConnect Tasks</h2>
            <TodoInput onAdd={handleAddTodo} isAdding={isAdding} />

            {isLoading ? (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Lade ToDos...
                </div>
            ) : (
                <ul className={styles.list}>
                    {todos.map(todo => (
                        <TodoItem
                            key={todo.id}
                            todo={todo}
                            onToggle={handleToggle}
                            onDelete={handleDelete}
                            isBusy={busyIds.includes(todo.id)}
                        />
                    ))}
                </ul>
            )}
        </div>
    );
}
