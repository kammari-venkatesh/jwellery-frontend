import { useCallback, useEffect, useRef, useState } from 'react';

import {
  isAmbiguousFailure,
  MAX_MERGE_ATTEMPTS,
  newMergeKey,
  readPendingMerges,
  writePendingMerge,
} from '../services/commerce/guestMerge.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Runs one retry-safe guest → account merge for `kind` ('bag' | 'wishlist').
 *
 * Starts only when (a) this tab completed a sign-in (`signInSerial` increased) and there is
 * guest data, or (b) an operation for the same customer is still awaiting acknowledgement in
 * this tab session (an interrupted request). Never on a plain session restore, so there are no
 * automatic merge loops; after MAX_MERGE_ATTEMPTS ambiguous failures it stops and waits for an
 * explicit `retry()`.
 *
 * `send(payload, key)` performs the request; `acknowledge(result, record)` updates guest data
 * from the acknowledgement. The same key and payload are reused for every retry.
 */
export function useAccountMerge({ kind, customerId, signInSerial, snapshot, send, acknowledge }) {
  const [state, setState] = useState({ status: 'idle', notice: null });
  const handledSerialRef = useRef(0);
  const runningRef = useRef(false);
  const latest = useRef({ snapshot, send, acknowledge, customerId });
  useEffect(() => {
    latest.current = { snapshot, send, acknowledge, customerId };
  });

  const run = useCallback(
    async (record) => {
      if (runningRef.current) return;
      runningRef.current = true;
      setState({ status: 'merging', notice: null });
      let current = record;
      try {
        while (current.attempts < MAX_MERGE_ATTEMPTS) {
          if (latest.current.customerId !== current.customerId) return;
          current = { ...current, attempts: current.attempts + 1 };
          writePendingMerge(kind, current);
          try {
            const result = await latest.current.send(current.payload, current.key);
            writePendingMerge(kind, null);
            const notice = latest.current.acknowledge(result, current);
            setState({ status: 'done', notice });
            return;
          } catch (error) {
            if (!isAmbiguousFailure(error)) {
              // Definite refusal (409 key conflict, 400, 401, 403): nothing was merged by this
              // request. Guest data stays on the device untouched.
              writePendingMerge(kind, null);
              setState({ status: 'failed', notice: null, error });
              return;
            }
            if (current.attempts < MAX_MERGE_ATTEMPTS) await wait(400 * current.attempts);
          }
        }
        // Still ambiguous: keep the record (same key) for an explicit retry.
        setState({ status: 'interrupted', notice: null });
      } finally {
        runningRef.current = false;
      }
    },
    [kind],
  );

  useEffect(() => {
    if (!customerId) return;
    const pending = readPendingMerges()[kind];
    let record = pending?.customerId === customerId ? pending : null;
    if (pending && !record) writePendingMerge(kind, null); // another customer's operation
    const freshSignIn = signInSerial > handledSerialRef.current;
    handledSerialRef.current = signInSerial;
    if (record && record.attempts >= MAX_MERGE_ATTEMPTS) {
      // An interrupted operation that already used its automatic attempts: offer retry only.
      queueMicrotask(() => setState({ status: 'interrupted', notice: null }));
      return;
    }
    if (!record && freshSignIn) {
      const payload = latest.current.snapshot();
      if (!payload.length) return;
      record = { customerId, key: newMergeKey(kind), payload, attempts: 0 };
      writePendingMerge(kind, record);
    }
    if (record) run(record);
  }, [kind, customerId, signInSerial, run]);

  /** Explicit retry of an interrupted operation (same key and payload). */
  const retry = useCallback(() => {
    const record = readPendingMerges()[kind];
    if (record?.customerId === latest.current.customerId) run({ ...record, attempts: 0 });
  }, [kind, run]);

  const dismiss = useCallback(() => setState({ status: 'idle', notice: null }), []);

  return { ...state, retry, dismiss };
}
