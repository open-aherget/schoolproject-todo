import { useEffect, useRef } from 'react';

/**
 * Periodically executes an asynchronous callback while the browser tab is visible.
 *
 * @param {() => Promise<void>} callback
 * @param {number} intervalMs
 */
export function usePolling(callback, intervalMs) {
    const callbackRef = useRef(callback);
    const isRunningRef = useRef(false);

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => {
        /**
         * Executes the latest callback if the tab is visible and no previous run is active.
         */
        async function executePoll() {
            if (document.hidden || isRunningRef.current) {
                return;
            }

            isRunningRef.current = true;

            try {
                await callbackRef.current();
            } finally {
                isRunningRef.current = false;
            }
        }

        /**
         * Triggers an immediate poll when the user returns to the browser tab.
         */
        function handleVisibilityChange() {
            if (!document.hidden) {
                void executePoll();
            }
        }

        const intervalId = window.setInterval(() => {
            void executePoll();
        }, intervalMs);

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.clearInterval(intervalId);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [intervalMs]);
}
