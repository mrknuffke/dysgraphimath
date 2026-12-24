import React, { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { X } from 'lucide-react';
import { logger } from '../../utils/logger';
import './ReloadPrompt.css';

const ReloadPrompt = () => {
    // With autoUpdate, we just need to handle the offline ready toast
    const {
        offlineReady: [offlineReady, setOfflineReady],
        needRefresh: [needRefresh, setNeedRefresh],
        updateServiceWorker,
    } = useRegisterSW({
        onRegistered(r) {
            logger.log('SW Registered: ' + r);
        },
        onRegisterError(error) {
            logger.error('SW registration error', error);
        },
    });

    // It sits over the solver's undo button, so don't leave it there.
    useEffect(() => {
        if (!offlineReady) return undefined;
        const timer = setTimeout(() => setOfflineReady(false), 4000);
        return () => clearTimeout(timer);
    }, [offlineReady, setOfflineReady]);

    const close = () => {
        setOfflineReady(false);
        setNeedRefresh(false);
    };

    // If it needs refresh (which shouldn't happen often in autoUpdate, but just in case)
    // we can just auto-trigger it or show a simple message. 
    // For now, adhering to user request of "update the site", we'll verify if we need to force it.
    // In autoUpdate, the browser should handle it. 

    // We'll keep the toast only for "Ready to work offline" or if a surprisingly stuck update occurs.
    if (!offlineReady && !needRefresh) return null;

    return (
        <div className="reload-prompt-toast">
            <div className="reload-prompt-message">
                {offlineReady ? (
                    <span>Saved for offline use</span>
                ) : (
                    <span>Updating...</span>
                )}
            </div>
            {/* In autoUpdate, needRefresh is transient, but if it stays, let user click */}
            {needRefresh && (
                <button className="reload-btn" onClick={() => updateServiceWorker(true)}>Reload</button>
            )}
            <button className="close-btn" onClick={close}>
                <X size={14} />
            </button>
        </div>
    );
};

export default ReloadPrompt;
