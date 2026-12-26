// Constants for the test attempt hooks (`useAttempt.ts`).

import { HTTP_ERROR_KIND } from '@/utils/http.constant';
import type { HttpError } from '@/utils/http.types';

export const AUTH_REQUIRED_STATUS = 401;

/** Stands in for the server's 401 when there is no valid token to send. */
export const SIGNED_OUT_ERROR: HttpError = {
  kind: HTTP_ERROR_KIND.api,
  message: 'Sign in to continue.',
  status: AUTH_REQUIRED_STATUS,
  code: 'AUTH_REQUIRED',
};

export const MS_PER_SECOND = 1000;

// The shortest wait before asking the server again once the local countdown
// has reached zero, so a server that is a moment behind is not flooded.
export const ZERO_RETRY_MS = 1000;
