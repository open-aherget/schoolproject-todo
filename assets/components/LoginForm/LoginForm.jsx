import React, { useState } from 'react';
import styles from './LoginForm.module.css';

/**
 * Renders the email and password authentication form.
 *
 * @param {Object} props
 * @param {(email: string, password: string) => Promise<void>} props.onLogin
 * @param {boolean} props.isSubmitting
 * @param {string|null} props.errorMessage
 */
export default function LoginForm({ onLogin, isSubmitting, errorMessage }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    /**
     * Validates non-empty credentials and delegates submission to the parent handler.
     *
     * @param {React.FormEvent<HTMLFormElement>} event
     */
    const handleSubmit = async (event) => {
        event.preventDefault();

        const trimmedEmail = email.trim();
        if (!trimmedEmail || !password || isSubmitting) {
            return;
        }

        await onLogin(trimmedEmail, password);
    };

    return (
        <section className={styles.wrapper}>
            <form className={styles.card} onSubmit={handleSubmit}>
                <h2 className={styles.title}>Anmelden</h2>
                <p className={styles.subtitle}>
                    Melde dich mit deinem CustomConnect-Konto an, um deine ToDos zu verwalten.
                </p>

                {errorMessage && (
                    <div className={styles.error} role="alert">
                        {errorMessage}
                    </div>
                )}

                <div className={styles.field}>
                    <label htmlFor="login-email" className={styles.label}>
                        E-Mail
                    </label>
                    <input
                        id="login-email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className={styles.input}
                        autoComplete="username"
                        required
                        disabled={isSubmitting}
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="login-password" className={styles.label}>
                        Passwort
                    </label>
                    <input
                        id="login-password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className={styles.input}
                        autoComplete="current-password"
                        required
                        disabled={isSubmitting}
                    />
                </div>

                <button
                    type="submit"
                    className={styles.button}
                    disabled={isSubmitting || !email.trim() || !password}
                >
                    {isSubmitting ? 'Anmelden...' : 'Anmelden'}
                </button>
            </form>
        </section>
    );
}
