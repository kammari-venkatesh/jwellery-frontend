import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';

import { AuthProvider } from '../context/AuthContext.jsx';
import { DataAdapterProvider } from '../context/DataAdapterContext.jsx';
import { AdminBasePathContext } from '../routes/adminPaths.js';
import { routes as defaultRoutes } from '../routes/routes.jsx';
import { createMockCatalogueAdapter } from '../services/adapters/catalogueAdapter.js';

export const DEFAULT_TEST_ADMIN = {
  id: 'admin-test-1',
  fullName: 'Test Operator',
  email: 'operator@ayra.test',
  mobile: null,
  emailVerified: true,
};

export function renderRoute(path = '/', options = {}) {
  const initialSession = 'initialSession' in options ? options.initialSession : DEFAULT_TEST_ADMIN;
  const {
    authAdapter = undefined,
    catalogueAdapter = undefined,
    ordersAdapter = undefined,
    basePath = '',
    routes = defaultRoutes,
  } = options;
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const effectiveCatalogueAdapter = catalogueAdapter ?? createMockCatalogueAdapter();

  return {
    router,
    catalogueAdapter: effectiveCatalogueAdapter,
    ...render(
      <AuthProvider initialSession={initialSession} adapter={authAdapter}>
        <DataAdapterProvider adapter={effectiveCatalogueAdapter} ordersAdapter={ordersAdapter}>
          <AdminBasePathContext.Provider value={basePath}>
            <RouterProvider router={router} />
          </AdminBasePathContext.Provider>
        </DataAdapterProvider>
      </AuthProvider>,
    ),
  };
}
