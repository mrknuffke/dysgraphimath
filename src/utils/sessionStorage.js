/**
 * Utility for persisting and resuming solver sessions
 * Saves to localStorage to allow students to close the browser and resume later
 */

const SESSION_KEY = 'dysgraphimath_active_session';
const SESSIONS_KEY = 'dysgraphimath_saved_sessions';

import { logger } from './logger';


/**
 * Save current session state to localStorage
 */
export function saveSession(sessionData) {
  try {
    const session = {
      ...sessionData,
      timestamp: Date.now(),
      version: '1.0'
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return true;
  } catch (error) {
    logger.error('Failed to save session:', error);
    return false;
  }
}

/**
 * Load the active session from localStorage
 */
export function loadSession() {
  try {
    const data = localStorage.getItem(SESSION_KEY);
    if (!data) return null;

    const session = JSON.parse(data);

    // Check if session is older than 7 days
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    if (Date.now() - session.timestamp > sevenDays) {
      clearSession();
      return null;
    }

    return session;
  } catch (error) {
    logger.error('Failed to load session:', error);
    return null;
  }
}

/**
 * Clear the active session
 */
export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    return true;
  } catch (error) {
    logger.error('Failed to clear session:', error);
    return false;
  }
}

/**
 * Check if there's an active session
 */
export function hasActiveSession() {
  return !!loadSession();
}

/**
 * Save session to the saved sessions list (for multiple saved sessions)
 */
export function saveSessionToList(sessionData, sessionName) {
  try {
    const sessions = getSavedSessions();
    const newSession = {
      ...sessionData,
      name: sessionName,
      id: Date.now().toString(),
      timestamp: Date.now(),
      version: '1.0'
    };

    sessions.push(newSession);

    // Keep only last 10 sessions
    const recentSessions = sessions.slice(-10);
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(recentSessions));

    return newSession.id;
  } catch (error) {
    logger.error('Failed to save session to list:', error);
    return null;
  }
}

/**
 * Get all saved sessions
 */
export function getSavedSessions() {
  try {
    const data = localStorage.getItem(SESSIONS_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    logger.error('Failed to load saved sessions:', error);
    return [];
  }
}

/**
 * Load a specific saved session by ID
 */
export function loadSavedSession(sessionId) {
  try {
    const sessions = getSavedSessions();
    return sessions.find(s => s.id === sessionId) || null;
  } catch (error) {
    logger.error('Failed to load saved session:', error);
    return null;
  }
}

/**
 * Delete a saved session by ID
 */
export function deleteSavedSession(sessionId) {
  try {
    const sessions = getSavedSessions();
    const filtered = sessions.filter(s => s.id !== sessionId);
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    logger.error('Failed to delete saved session:', error);
    return false;
  }
}
