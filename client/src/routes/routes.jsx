import InlineLoader from '../components/feedback/InlineLoader';
import RouteErrorPage from '../components/feedback/RouteErrorPage';
import RootLayout from '../layouts/RootLayout';
import StorefrontLayout from '../layouts/StorefrontLayout';
import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';
import PreviewPage from '../pages/PreviewPage';

/**
 * Internal design-system reference. Included in development, and in a build only when
 * VITE_ENABLE_DESIGN_SYSTEM=true (e.g. a protected review deployment). Both conditions are
 * static at build time, so production builds drop the route AND its lazy chunk entirely.
 */
export const DESIGN_SYSTEM_ENABLED =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_DESIGN_SYSTEM === 'true';

const designSystemRoutes = DESIGN_SYSTEM_ENABLED
  ? [
      {
        path: 'design-system',
        // Shown while the lazy chunk loads on a direct first visit.
        hydrateFallbackElement: <InlineLoader label="Loading design system" showLabel />,
        lazy: async () => ({ Component: (await import('../pages/DesignSystemPage')).default }),
      },
    ]
  : [];

/**
 * Route table shared by the browser router and tests (createMemoryRouter).
 * Future pages are added here with route-level code splitting (`lazy`).
 */
/**
 * Temporary destinations for navigation links whose pages arrive in later phases. Each renders
 * PreviewPage, which says plainly that the page is not available yet.
 */
export const PREVIEW_PATHS = [
  'new-arrivals',
  'gifting',
  'gifting/*',
  'occasions/*',
  'shop/*',
  'collections/*',
  'products/*',
  'story',
  'care',
  'shipping-info',
  'payment-info',
  'assistance',
  'lookbook',
  'privacy',
  'terms',
  'cookies',
  'accessibility',
  'account',
  'wishlist',
  'bag',
];

export const routes = [
  {
    errorElement: <RouteErrorPage />,
    children: [
      {
        // Customer storefront: announcement bar + sticky header on every page.
        element: <StorefrontLayout />,
        children: [
          { index: true, element: <HomePage /> },
          ...PREVIEW_PATHS.map((path) => ({ path, element: <PreviewPage /> })),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      {
        // Internal tools keep the bare shell (no storefront chrome).
        element: <RootLayout />,
        children: designSystemRoutes,
      },
    ],
  },
];
