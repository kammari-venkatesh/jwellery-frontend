/**
 * Bounded request cache with in-flight de-duplication (Phase 19B).
 *
 * - At most `max` settled entries (least recently used evicted first), each fresh for `ttlMs`.
 * - Concurrent callers of one key share a single request; the request is aborted only when
 *   every caller has released it (a component unmounting or a query changing).
 * - Failures are never cached, so "Try again" always reaches the network.
 * - `clear()` drops everything (used on sign-out-independent hard refresh paths and tests).
 */
export function createRequestCache({ max = 60, ttlMs = 60_000, now = () => Date.now() } = {}) {
  const entries = new Map();
  const inflight = new Map();

  function get(key) {
    const entry = entries.get(key);
    if (!entry) return undefined;
    if (now() - entry.at > ttlMs) {
      entries.delete(key);
      return undefined;
    }
    entries.delete(key);
    entries.set(key, entry);
    return entry.value;
  }

  function set(key, value) {
    entries.delete(key);
    entries.set(key, { value, at: now() });
    while (entries.size > max) entries.delete(entries.keys().next().value);
  }

  /** Returns `{ promise, release }`. `loader(signal)` runs at most once per key at a time. */
  function load(key, loader) {
    const cached = get(key);
    if (cached !== undefined) return { promise: Promise.resolve(cached), release() {} };
    let record = inflight.get(key);
    if (!record) {
      const controller = new AbortController();
      record = { controller, refs: 0, promise: null };
      record.promise = Promise.resolve()
        .then(() => loader(controller.signal))
        .then(
          (value) => {
            if (inflight.get(key) === record) inflight.delete(key);
            if (!controller.signal.aborted) set(key, value);
            return value;
          },
          (error) => {
            if (inflight.get(key) === record) inflight.delete(key);
            throw error;
          },
        );
      // Unobserved rejections of abandoned requests are expected; callers observe their own.
      record.promise.catch(() => {});
      inflight.set(key, record);
    }
    record.refs += 1;
    let released = false;
    return {
      promise: record.promise,
      release() {
        if (released) return;
        released = true;
        record.refs -= 1;
        if (record.refs === 0 && inflight.get(key) === record) {
          inflight.delete(key);
          record.controller.abort();
        }
      },
    };
  }

  return Object.freeze({
    get,
    set,
    load,
    clear() {
      entries.clear();
    },
    get size() {
      return entries.size;
    },
    get pending() {
      return inflight.size;
    },
  });
}
