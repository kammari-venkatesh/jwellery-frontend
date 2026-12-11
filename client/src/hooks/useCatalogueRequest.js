import { useCallback, useEffect, useState } from 'react';

/**
 * Subscribes a component to one catalogue request: `{ key, peek, load }` from
 * `services/catalogue/live`. Returns `{ status, data, error, retry }`:
 * - a cached response renders immediately (no loading flash);
 * - a new key cancels interest in the previous request (it is aborted once nobody else
 *   waits for it), so a slow obsolete response can never replace a newer one;
 * - errors are kept per key; `retry()` reissues the request.
 * A null `request` means "nothing to load" (`status: 'idle'`).
 */
export function useCatalogueRequest(request) {
  const key = request?.key ?? null;
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState({ key: null, attempt: -1, data: undefined, error: null });

  useEffect(() => {
    if (!request || request.peek() !== undefined) return undefined;
    let active = true;
    const { promise, release } = request.load();
    promise.then(
      (data) => {
        if (active) setSettled({ key: request.key, attempt, data, error: null });
      },
      (error) => {
        if (active && error?.name !== 'AbortError') {
          setSettled({ key: request.key, attempt, data: undefined, error });
        }
      },
    );
    return () => {
      active = false;
      release();
    };
    // `request` objects are recreated each render; the key identifies the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  if (!request) return { status: 'idle', data: undefined, error: null, retry };
  const cached = request.peek();
  if (cached !== undefined) return { status: 'success', data: cached, error: null, retry };
  if (settled.key === key && settled.attempt === attempt) {
    if (settled.error) return { status: 'error', data: undefined, error: settled.error, retry };
    if (settled.data !== undefined) {
      return { status: 'success', data: settled.data, error: null, retry };
    }
  }
  return { status: 'loading', data: undefined, error: null, retry };
}
