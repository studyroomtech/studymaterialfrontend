'use client';

// Full screen for the whole page (`document.documentElement`).
//
// `isFullscreen` follows the browser's `fullscreenchange` event, so it also
// turns false when the learner presses Esc. A refused request and a missing
// API both resolve quietly: the caller carries on in the normal page.

import { useCallback, useEffect, useState } from 'react';

import type { UseFullscreenResult } from './useFullscreen.types';

// ponytail: unprefixed API only. Safari before 16.4 and iPhone Safari count as
// unsupported and run the page normally; add the webkit names if that matters.
const canFullscreen = (): boolean =>
  typeof document !== 'undefined' &&
  document.fullscreenEnabled === true &&
  typeof document.documentElement.requestFullscreen === 'function';

export const useFullscreen = (): UseFullscreenResult => {
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    setIsSupported(canFullscreen());
    const sync = (): void => setIsFullscreen(document.fullscreenElement !== null);
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const enter = useCallback(async (): Promise<boolean> => {
    if (!canFullscreen()) {
      return false;
    }
    if (document.fullscreenElement !== null) {
      return true;
    }
    try {
      await document.documentElement.requestFullscreen();
      return true;
    } catch {
      // Refused (no click behind the call, or blocked by the browser).
      return false;
    }
  }, []);

  const exit = useCallback(async (): Promise<void> => {
    if (typeof document === 'undefined' || !document.fullscreenElement) {
      return;
    }
    try {
      await document.exitFullscreen();
    } catch {
      // Already out of full screen.
    }
  }, []);

  return { isSupported, isFullscreen, enter, exit };
};
