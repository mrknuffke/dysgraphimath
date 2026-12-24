import { useEffect } from 'react';

/**
 * Keeps --app-height at the height that's really visible. On iPads and phones the
 * on-screen keyboard covers the page instead of shrinking it, hiding the last line.
 */
export function useAppHeight() {
    useEffect(() => {
        const viewport = window.visualViewport;
        if (!viewport) return;
        const update = () => {
            if (viewport.scale > 1.01) return; // pinch zoom, not a keyboard
            document.documentElement.style.setProperty('--app-height', `${viewport.height}px`);
        };
        update();
        viewport.addEventListener('resize', update);
        return () => viewport.removeEventListener('resize', update);
    }, []);
}
