import React, { useState } from 'react';
import styles from './RightSidebar.module.css';

/**
 * Right profile sidebar component displaying authentication status and logout action.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {{id: number, email: string, roles: string[]}|null} [props.user=null]
 * @param {() => Promise<void>} [props.onLogout]
 */
export default function RightSidebar({ isOpen, user = null, onLogout }) {
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    /**
     * Prevents duplicate logout requests and invokes the logout callback.
     */
    const handleLogoutClick = async () => {
        if (!onLogout || isLoggingOut) {
            return;
        }

        setIsLoggingOut(true);

        try {
            await onLogout();
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <aside className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
            <div className={styles.content}>
                <h3 className={styles.heading}>Benutzerprofil</h3>
                {user ? (
                    <>
                        <p className={styles.text}>Eingeloggt als:</p>
                        <p className={styles.email}>{user.email}</p>
                        <button
                            type="button"
                            className={styles.logoutButton}
                            onClick={handleLogoutClick}
                            disabled={isLoggingOut}
                        >
                            {isLoggingOut ? 'Melde ab...' : 'Abmelden'}
                        </button>
                    </>
                ) : (
                    <p className={styles.text}>Nicht angemeldet</p>
                )}
            </div>
        </aside>
    );
}
