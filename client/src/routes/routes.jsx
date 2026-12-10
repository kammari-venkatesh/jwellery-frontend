import InlineLoader from '../components/feedback/InlineLoader';
import RouteErrorPage from '../components/feedback/RouteErrorPage';
import RootLayout from '../layouts/RootLayout';
import StorefrontLayout from '../layouts/StorefrontLayout';
import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';
import PreviewPage from '../pages/PreviewPage';
import ProductListingPage from '../pages/ProductListingPage';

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

function listingRoute(path, routeType) {
  return {
    path,
    element: <ProductListingPage routeType={routeType} />,
  };
}

/**
 * Phase 09 product discovery routes sharing `ProductListingPage`.
 */
export const CATALOGUE_DISCOVERY_ROUTES = [
  listingRoute('shop', 'category'),
  listingRoute('shop/:category', 'category'),
  listingRoute('shop/:category/:subcategory', 'category'),
  listingRoute('new-arrivals', 'new-arrivals'),
  listingRoute('bestsellers', 'bestsellers'),
  listingRoute('collections', 'collection'),
  listingRoute('collections/:slug', 'collection'),
  listingRoute('occasions/:slug', 'occasion'),
  listingRoute('gifting', 'gifting'),
  listingRoute('gifting/:slug', 'gifting'),
  listingRoute('search', 'search'),
];

/**
 * Temporary destinations for navigation links whose pages arrive in Phases 10–13 (PDP, Account,
 * Wishlist, Bag, Content/Legal pages). Each renders PreviewPage honestly.
 */
export const PREVIEW_PATHS = [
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
        // Customer storefront: header + persistent wishlist + routed page + editorial footer.
        element: <StorefrontLayout />,
        children: [
          { index: true, element: <HomePage /> },
          ...CATALOGUE_DISCOVERY_ROUTES,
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
