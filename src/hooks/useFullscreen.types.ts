// Types for the full screen hook (`useFullscreen.ts`).

export interface UseFullscreenResult {
  /** False where the browser has no Fullscreen API (for example iPhone Safari). */
  isSupported: boolean;
  /** True while the page is in full screen. */
  isFullscreen: boolean;
  /**
   * Ask for full screen on the whole page. Call it from a click handler: the
   * browser refuses otherwise. Resolves to whether the page is in full screen.
   */
  enter: () => Promise<boolean>;
  /** Leave full screen. Safe to call when the page is not in it. */
  exit: () => Promise<void>;
}
