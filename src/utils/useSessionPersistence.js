import { useEffect, useRef } from 'react';
import { saveSession } from './sessionStorage';

const SAVE_WITHIN_MS = 2000;

/**
 * Keeps the open session in localStorage: within two seconds of a change, and at once
 * when the page is hidden or closed.
 * @param {Object | null} session null when there is nothing to save
 */
export function useSessionPersistence(session) {
  const latest = useRef(null);
  const timer = useRef(null);

  // Runs after every render. A save that is already waiting picks up the newest session.
  useEffect(() => {
    latest.current = session;
    if (session) {
      timer.current ??= setTimeout(() => {
        timer.current = null;
        saveSession(latest.current);
      }, SAVE_WITHIN_MS);
    } else {
      clearTimeout(timer.current);
      timer.current = null;
    }
  });

  useEffect(() => {
    // Saves only what is still waiting, so closing an old tab can't replace newer work from another one.
    const saveNow = () => {
      if (timer.current === null) return;
      clearTimeout(timer.current);
      timer.current = null;
      saveSession(latest.current);
    };
    const onVisibilityChange = () => { if (document.hidden) saveNow(); };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', saveNow);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', saveNow);
      saveNow();
    };
  }, []);
}
