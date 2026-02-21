import { useEffect, useRef } from 'react';
import { saveSession, clearSession } from './sessionStorage';

/**
 * Custom hook to auto-save session state to localStorage
 * Saves whenever significant state changes occur
 *
 * @param {Object} sessionState - The current session state to persist
 * @param {boolean} enabled - Whether auto-save is enabled
 * @param {number} debounceMs - Debounce delay in milliseconds (default 2000)
 */
export function useSessionPersistence(sessionState, enabled = true, debounceMs = 2000) {
  const saveTimeoutRef = useRef(null);

  useEffect(() => {
    if (!enabled || !sessionState) {
      return;
    }

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Debounce the save operation
    saveTimeoutRef.current = setTimeout(() => {
      saveSession(sessionState);
    }, debounceMs);

    // Cleanup on unmount
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [sessionState, enabled, debounceMs]);

  return {
    clearSession
  };
}
