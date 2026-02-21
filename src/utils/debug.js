/**
 * Gated logging utility.
 * All console output is suppressed in production builds.
 * Usage: import { log, warn, err } from '../utils/debug';
 */
const isDev = import.meta.env.DEV;

export const log = (...args) => isDev && console.log(...args);
export const warn = (...args) => isDev && console.warn(...args);
export const err = (...args) => isDev && console.error(...args);
