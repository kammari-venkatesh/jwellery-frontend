import { useEffect, useState } from 'react';

import { getHealth, getReadiness } from '../services/systemService.js';

const INITIAL_STATUS = { api: 'checking', database: 'checking' };

/**
 * Reports API liveness and database readiness for the Phase 00 foundation screen.
 * Values: 'checking' | 'up' | 'down'.
 */
export function useBackendStatus() {
  const [status, setStatus] = useState(INITIAL_STATUS);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function check() {
      const [health, readiness] = await Promise.allSettled([
        getHealth({ signal }),
        getReadiness({ signal }),
      ]);
      if (signal.aborted) return;
      setStatus({
        api: health.status === 'fulfilled' ? 'up' : 'down',
        database: readiness.status === 'fulfilled' ? 'up' : 'down',
      });
    }

    check();
    return () => controller.abort();
  }, []);

  return status;
}
