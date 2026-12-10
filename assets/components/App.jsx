import React from 'react';
import Layout from './Layout/Layout';
import TodoList from './TodoList/TodoList';
import LoginForm from './LoginForm/LoginForm';
import { useAuth } from '../hooks/useAuth';
import '../styles/theme.css';

/**
 * Root application component coordinating authentication state and main view rendering.
 */
export default function App() {
    const {
        user,
        isCheckingAuth,
        isSubmitting,
        authError,
        login,
        logout,
    } = useAuth();

    /**
     * Resolves the main content view based on the current authentication state.
     *
     * @returns {React.ReactNode}
     */
    const renderContent = () => {
        if (isCheckingAuth) {
            return (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Prüfe Anmeldung...
                </div>
            );
        }

        if (!user) {
            return (
                <LoginForm
                    onLogin={login}
                    isSubmitting={isSubmitting}
                    errorMessage={authError}
                />
            );
        }

        return <TodoList />;
    };

    return (
        <Layout user={user} onLogout={logout}>
            {renderContent()}
        </Layout>
    );
}
