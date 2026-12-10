import React, { useState } from 'react';
import Header from '../Header/Header';
import LeftSidebar from '../LeftSidebar/LeftSidebar';
import RightSidebar from '../RightSidebar/RightSidebar';
import Toast from '../Toast/Toast';
import styles from './Layout.module.css';

/**
 * Layout component orchestrating header, sidebars, backdrop, toast container, and main content.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {{id: number, email: string, roles: string[]}|null} [props.user=null]
 * @param {() => Promise<void>} [props.onLogout]
 */
export default function Layout({ children, user = null, onLogout }) {
    const [isLeftOpen, setIsLeftOpen] = useState(false);
    const [isRightOpen, setIsRightOpen] = useState(false);

    /**
     * Toggles left sidebar visibility.
     */
    const toggleLeft = () => {
        setIsLeftOpen(prev => !prev);
    };

    /**
     * Toggles right sidebar visibility.
     */
    const toggleRight = () => {
        setIsRightOpen(prev => !prev);
    };

    /**
     * Closes both left and right sidebars.
     */
    const closeAll = () => {
        setIsLeftOpen(false);
        setIsRightOpen(false);
    };

    /**
     * Closes sidebars and triggers the user logout callback.
     */
    const handleLogout = async () => {
        closeAll();

        if (onLogout) {
            await onLogout();
        }
    };

    return (
        <div className={styles.container}>
            <Header onToggleLeft={toggleLeft} onToggleRight={toggleRight} />
            <LeftSidebar isOpen={isLeftOpen} />
            <RightSidebar isOpen={isRightOpen} user={user} onLogout={handleLogout} />
            <Toast />

            {(isLeftOpen || isRightOpen) && (
                <div className={styles.backdrop} onClick={closeAll} />
            )}

            <main className={`${styles.mainContent} ${isLeftOpen ? styles.shiftLeft : ''} ${isRightOpen ? styles.shiftRight : ''}`}>
                {children}
            </main>
        </div>
    );
}
