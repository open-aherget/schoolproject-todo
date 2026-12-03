import React, { useState, useEffect } from 'react';
import TodoItem from '../TodoItem/TodoItem';
import TodoInput from '../TodoInput/TodoInput';
import { todoApi } from '../../services/todoApi';
import styles from './TodoList.module.css';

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
    const [updatingIds, setUpdatingIds] = useState([]);

    useEffect(() => {
        /**
         * Fetches initial todo items from the API.
         */
        async function loadTodos() {
            try {
                const data = await todoApi.fetchTodos();
                setTodos(data);
            } catch (error) {
                console.error('Fehler beim Laden der ToDos:', error.message);
            } finally {
                setIsLoading(false);
            }
        }

        void loadTodos();
    }, []);

    /**
     * Sends the inverted completion status to the API and updates state upon confirmation.
     *
     * @param {number} id
     */
    const handleToggle = async (id) => {
        if (updatingIds.includes(id)) {
            return;
        }

        const targetTodo = todos.find(todo => todo.id === id);
        if (!targetTodo) {
            return;
        }

        setUpdatingIds(prevIds => [...prevIds, id]);

        try {
            const updatedTodo = await todoApi.updateTodoStatus(id, !targetTodo.completed);
            setTodos(prevTodos =>
                prevTodos.map(todo => (todo.id === id ? updatedTodo : todo))
            );
        } catch (error) {
            console.error('Fehler beim Aktualisieren des Status:', error.message);
        } finally {
            setUpdatingIds(prevIds => prevIds.filter(itemId => itemId !== id));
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
     * Removes a todo item from the local state.
     *
     * @param {number} id
     */
    const handleDelete = (id) => {
        setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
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
                        />
                    ))}
                </ul>
            )}
        </div>
    );
}
