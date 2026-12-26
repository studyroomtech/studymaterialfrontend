// `httpRequest` and the global error toast: a request the caller cancelled is
// silent; a real failure is still announced.

import { afterEach, describe, expect, it, vi } from 'vitest';

import { httpRequest } from './http';
import { subscribeToast } from './toastBus';

/** A fetch that never answers and rejects when its signal aborts. */
function hangingFetch(_input: unknown, init?: RequestInit): Promise<Response> {
  return new Promise((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () =>
      reject(new DOMException('Aborted', 'AbortError')),
    );
  });
}

function collectToasts(): { messages: string[]; stop: () => void } {
  const messages: string[] = [];
  const stop = subscribeToast((toast) => messages.push(toast.message));
  return { messages, stop };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('httpRequest error toast', () => {
  it('stays silent when the caller cancels the request', async () => {
    vi.stubGlobal('fetch', hangingFetch);
    const toasts = collectToasts();
    const controller = new AbortController();
    const pending = httpRequest('http://example.test/a', {
      signal: controller.signal,
    });
    controller.abort();
    const result = await pending;
    toasts.stop();
    expect(result.ok).toBe(false);
    expect(toasts.messages).toEqual([]);
  });

  it('still announces a network failure', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')));
    const toasts = collectToasts();
    const result = await httpRequest('http://example.test/b');
    toasts.stop();
    expect(result.ok).toBe(false);
    expect(toasts.messages).toHaveLength(1);
  });

  it('still announces a timeout, even with a caller signal', async () => {
    vi.stubGlobal('fetch', hangingFetch);
    const toasts = collectToasts();
    const result = await httpRequest('http://example.test/c', {
      signal: new AbortController().signal,
      timeoutMs: 5,
    });
    toasts.stop();
    expect(result.ok ? null : result.error.kind).toBe('timeout');
    expect(toasts.messages).toHaveLength(1);
  });
});
