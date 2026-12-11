import { useLayoutEffect } from 'react';
import { useRoutes } from 'react-router';

import ErrorBoundary from './components/feedback/ErrorBoundary';
import { adminBrand } from './config/brand.js';
import { AuthProvider } from './context/AuthContext.jsx';
import { DataAdapterProvider } from './context/DataAdapterContext.jsx';
import { AdminBasePathContext } from './routes/adminPaths.js';
import { createAdminRoutes } from './routes/routes.jsx';
import './styles/scoped.css';

const UNIFIED_ADMIN_ROUTES = createAdminRoutes({ relative: true });

function AdminRouteTree({ routes }) {
  return useRoutes(routes);
}

/**
 * Lazy-loaded administration application mounted at `/admin/*` inside the unified frontend.
 *
 * Isolation guarantees:
 * - Never renders storefront header, footer, hero, newsletter, opening overlay or customer providers.
 * - Confines admin typography and base rules inside `[data-ayra-admin]` (`styles/scoped.css`).
 * - Always declares `<meta name="robots" content="noindex, nofollow" />` in React 19 head hoisting.
 */
export default function UnifiedAdminApp({
  basePath = '/admin',
  routes = UNIFIED_ADMIN_ROUTES,
  authAdapter,
  initialSession,
  catalogueAdapter,
  ordersAdapter,
} = {}) {
  const hasStaticRobots =
    typeof document !== 'undefined' &&
    Boolean(document.head?.querySelector('meta[name="robots"][data-static-seo]'));

  useLayoutEffect(() => {
    if (!document.title) {
      document.title = adminBrand.name;
    }
  }, []);

  return (
    <div data-ayra-admin="">
      {hasStaticRobots ? null : <meta name="robots" content="noindex, nofollow" />}
      <ErrorBoundary>
        <AuthProvider adapter={authAdapter} initialSession={initialSession}>
          <DataAdapterProvider adapter={catalogueAdapter} ordersAdapter={ordersAdapter}>
            <AdminBasePathContext.Provider value={basePath}>
              <AdminRouteTree routes={routes} />
            </AdminBasePathContext.Provider>
          </DataAdapterProvider>
        </AuthProvider>
      </ErrorBoundary>
    </div>
  );
}
