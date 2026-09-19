import { useEffect } from 'react';

type KeyCombo = {
  key: string;
  ctrlOrMeta?: boolean;
  shift?: boolean;
  alt?: boolean;
};

/**
 * Stateful hook to listen for global keyboard shortcuts
 */
export function useKeyboardShortcut(
  combo: KeyCombo,
  callback: (e: KeyboardEvent) => void,
  enabled: boolean = true
) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const isKeyMatch = e.key.toLowerCase() === combo.key.toLowerCase();
      const isCtrlOrMetaMatch = combo.ctrlOrMeta ? e.metaKey || e.ctrlKey : true;
      const isShiftMatch = combo.shift ? e.shiftKey : true;
      const isAltMatch = combo.alt ? e.altKey : true;

      if (isKeyMatch && isCtrlOrMetaMatch && isShiftMatch && isAltMatch) {
        e.preventDefault();
        callback(e);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [combo, callback, enabled]);
}
