import { Suspense, lazy } from 'react';

import RouteErrorPage from '../components/feedback/RouteErrorPage';
import { LoadingState } from '../components/ui/StateBlocks.jsx';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../layouts/ProtectedRoute.jsx';

const LoginPage = lazy(() => import('../features/auth/LoginPage.jsx'));
const OverviewPage = lazy(() => import('../features/dashboard/OverviewPage.jsx'));
const ProductsPage = lazy(() => import('../features/products/ProductsPage.jsx'));
const ProductEditorPage = lazy(() => import('../features/products/ProductEditorPage.jsx'));
const VariantsPage = lazy(() => import('../features/products/VariantsPage.jsx'));
const CategoriesPage = lazy(() => import('../features/categories/CategoriesPage.jsx'));
const CollectionsPage = lazy(() => import('../features/collections/CollectionsPage.jsx'));
const InventoryPage = lazy(() => import('../features/inventory/InventoryPage.jsx'));
const MediaLibraryPage = lazy(() => import('../features/media/MediaLibraryPage.jsx'));
const OrdersPage = lazy(() => import('../features/orders/OrdersPage.jsx'));
const ReconciliationPage = lazy(() => import('../features/orders/ReconciliationPage.jsx'));
const OrderDetailPage = lazy(() => import('../features/orders/OrderDetailPage.jsx'));
const CustomersPage = lazy(() =>
  import('../features/provisional/CustomersPages.jsx').then((m) => ({ default: m.CustomersPage })),
);
const CustomerDetailPage = lazy(() =>
  import('../features/provisional/CustomersPages.jsx').then((m) => ({
    default: m.CustomerDetailPage,
  })),
);
const SettingsPage = lazy(() => import('../features/provisional/SettingsPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

function withSuspense(node) {
  return <Suspense fallback={<LoadingState label="Loading view…" />}>{node}</Suspense>;
}

/**
 * Admin route table. Independent from the customer storefront.
 * Protected workspace routes fail closed via `<ProtectedRoute />`.
 */
export const routes = [
  {
    path: '/login',
    element: withSuspense(<LoginPage />),
    errorElement: <RouteErrorPage />,
  },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: withSuspense(<OverviewPage />) },
          { path: 'catalog/products', element: withSuspense(<ProductsPage />) },
          { path: 'catalog/products/new', element: withSuspense(<ProductEditorPage />) },
          { path: 'catalog/products/:id', element: withSuspense(<ProductEditorPage />) },
          { path: 'catalog/products/:productId/variants', element: withSuspense(<VariantsPage />) },
          { path: 'catalog/categories', element: withSuspense(<CategoriesPage />) },
          { path: 'catalog/collections', element: withSuspense(<CollectionsPage />) },
          { path: 'catalog/inventory', element: withSuspense(<InventoryPage />) },
          { path: 'media', element: withSuspense(<MediaLibraryPage />) },
          { path: 'orders', element: withSuspense(<OrdersPage />) },
          { path: 'orders/reconciliation', element: withSuspense(<ReconciliationPage />) },
          { path: 'orders/:id', element: withSuspense(<OrderDetailPage />) },
          { path: 'customers', element: withSuspense(<CustomersPage />) },
          { path: 'customers/:id', element: withSuspense(<CustomerDetailPage />) },
          { path: 'settings', element: withSuspense(<SettingsPage />) },
          { path: '*', element: withSuspense(<NotFoundPage />) },
        ],
      },
    ],
  },
];
