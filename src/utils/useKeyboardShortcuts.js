import { useEffect } from 'react';

export const useKeyboardShortcuts = (shortcuts) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;
      const alt = e.altKey;

      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        if (!ctrl) return;
      }

      for (const shortcut of shortcuts) {
        const matchesKey = key === shortcut.key.toLowerCase();
        const matchesCtrl = shortcut.ctrl === ctrl;
        const matchesShift = shortcut.shift === shift;
        const matchesAlt = shortcut.alt === alt;

        if (matchesKey && matchesCtrl && matchesShift && matchesAlt) {
          e.preventDefault();
          shortcut.action();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
};
