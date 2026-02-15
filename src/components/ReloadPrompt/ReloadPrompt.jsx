import React, { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, X } from 'lucide-react';
import './ReloadPrompt.css';

const ReloadPrompt = () => {
    // interval of 0 means manual check only, but here we rely on the plugin's auto-detection
    const {
        offlineReady: [offlineReady, setOfflineReady],
        needRefresh: [needRefresh, setNeedRefresh],
        updateServiceWorker,
    } = useRegisterSW({
        onRegistered(r) {
            console.log('SW Registered: ' + r);
        },
        onRegisterError(error) {
            console.log('SW registration error', error);
        },
    });

    const close = () => {
        setOfflineReady(false);
        setNeedRefresh(false);
    };

    if (!offlineReady && !needRefresh) return null;

    return (
        <div className="reload-prompt-toast">
            <div className="reload-prompt-message">
                {offlineReady ? (
                    <span>App ready to work offline</span>
                ) : (
                    <span>New version available, click on reload button to update.</span>
                )}
            </div>
            {needRefresh && (
                <button
                    className="reload-btn"
                    onClick={() => updateServiceWorker(true)}
                >
                    <RefreshCw size={14} /> Reload
                </button>
            )}
            <button className="close-btn" onClick={close}>
                <X size={14} />
            </button>
        </div>
    );
};

export default ReloadPrompt;
