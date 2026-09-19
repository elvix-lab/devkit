import { useState, useCallback } from 'react';
import { copyTextToClipboard } from '../utils/clipboard';

interface UseClipboardOptions {
  timeout?: number;
}

/**
 * Stateful hook to copy text to clipboard with temporary success state
 */
export function useClipboard(options: UseClipboardOptions = {}) {
  const { timeout = 2000 } = options;
  const [copied, setCopied] = useState(false);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      const success = await copyTextToClipboard(text);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), timeout);
      }
      return success;
    },
    [timeout]
  );

  return { copied, copy };
}
