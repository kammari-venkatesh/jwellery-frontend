import { useEffect, useMemo, useState } from 'react';

import { LoadingState } from '../components/ui/StateBlocks.jsx';
import { env } from '../config/env.js';
import { DataAdapterContext } from '../hooks/useCatalogueAdapter.js';
import { OrderAdapterContext } from '../hooks/useOrdersAdapter.js';
import { apiClient } from '../services/apiClient.js';
import { createApiCatalogueAdapter } from '../services/adapters/apiCatalogueAdapter.js';
import { createOrdersAdapter } from '../services/adapters/ordersAdapter.js';

/**
 * Supplies catalogue and read-only transactional order repository adapters to routes.
 *
 * Production builds statically lock to API adapters with zero fixture/sandbox fallbacks.
 */
export function DataAdapterProvider({
  children,
  adapter: customAdapter,
  ordersAdapter: customOrdersAdapter,
}) {
  const needsDevMock = !customAdapter && import.meta.env.DEV && env.allowDevPreview;
  const [devMockAdapter, setDevMockAdapter] = useState(null);

  useEffect(() => {
    if (!import.meta.env.DEV || !needsDevMock) return undefined;
    let cancelled = false;
    import('../services/adapters/mockCatalogueAdapter.js').then(
      ({ createMockCatalogueAdapter }) => {
        if (!cancelled) setDevMockAdapter(createMockCatalogueAdapter());
      },
    );
    return () => {
      cancelled = true;
    };
  }, [needsDevMock]);

  const adapter = useMemo(() => {
    if (customAdapter) return customAdapter;
    if (needsDevMock) return devMockAdapter;
    return createApiCatalogueAdapter(apiClient);
  }, [customAdapter, needsDevMock, devMockAdapter]);

  const ordersAdapter = useMemo(() => {
    if (customOrdersAdapter) return customOrdersAdapter;
    return createOrdersAdapter({
      mode: adapter?.isPreview ? 'preview' : 'api',
      isProduction: import.meta.env.PROD,
      apiClient,
    });
  }, [customOrdersAdapter, adapter]);

  if (!adapter) {
    return <LoadingState label="Initializing workspace…" />;
  }

  return (
    <DataAdapterContext.Provider value={adapter}>
      <OrderAdapterContext.Provider value={ordersAdapter}>{children}</OrderAdapterContext.Provider>
    </DataAdapterContext.Provider>
  );
}
