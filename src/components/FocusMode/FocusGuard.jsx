import React, { useEffect, useState } from 'react';

const FocusGuard = () => {
    const [alertVisible, setAlertVisible] = useState(false);
    const [distractionCount, setDistractionCount] = useState(0);

    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                // User left the tab
                setDistractionCount(c => c + 1);
            } else {
                // User returned
                setAlertVisible(true);
            }
        };

        const handleBeforeUnload = (e) => {
            // Prevent accidental closure
            e.preventDefault();
            e.returnValue = '';
            return '';
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("beforeunload", handleBeforeUnload);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("beforeunload", handleBeforeUnload);
        };
    }, []);

    if (!alertVisible) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(5px)'
        }}>
            <div style={{
                background: 'white',
                padding: '2rem',
                borderRadius: '16px',
                textAlign: 'center',
                maxWidth: '400px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
            }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎯</div>
                <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>Stay Focused!</h2>
                <p style={{ color: '#64748b', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                    You've switched tabs <b>{distractionCount}</b> time{distractionCount !== 1 ? 's' : ''}.
                    Math needs your full attention to master it!
                </p>
                <button
                    onClick={() => setAlertVisible(false)}
                    style={{
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        padding: '0.8rem 2rem',
                        fontSize: '1rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600'
                    }}
                >
                    I'm Back on Track
                </button>
            </div>
        </div>
    );
};

export default FocusGuard;
