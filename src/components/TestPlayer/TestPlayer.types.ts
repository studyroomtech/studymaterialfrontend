// Types for the TestPlayer component.

import type { UseAttemptResult } from "@/hooks/api/useAttempt.types";
import type { UseFullscreenResult } from "@/hooks/useFullscreen.types";

export interface TestPlayerProps {
  /** The running attempt and its actions, from `useAttempt`. */
  session: UseAttemptResult;
  /** The page's full screen state, from `useFullscreen`. */
  fullscreen: UseFullscreenResult;
  /** Called when the learner clicks Save and exit. */
  onSaveAndExit: () => void;
}

export interface CountdownProps {
  label: string;
  /** Seconds left when the reading was taken. */
  seconds: number;
  /** `performance.now()` when the reading was taken. */
  receivedAt: number;
}

/** Which closing action is waiting for the learner's confirmation. */
export type ConfirmKind = "section" | "end";

export interface PendingConfirm {
  kind: ConfirmKind;
  /** The section on screen when the learner asked; a change cancels the request. */
  sectionId: string;
}
