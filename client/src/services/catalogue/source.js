import { createLiveCatalogue } from './live/liveCatalogue.js';

/**
 * Which catalogue the storefront reads (Phase 19B).
 *
 * - Production builds: always the live Phase 16 API. There is no fallback to the illustrative
 *   demonstration products, and the mock catalogue is not reachable from production data paths.
 * - Development and unit tests: the 24-piece illustrative mock by default, so the design
 *   system, visual regression and offline work keep running without a database. Set
 *   `VITE_CATALOGUE_SOURCE=live` to use the API in development.
 */
export const isLiveCatalogue =
  import.meta.env.PROD || import.meta.env.VITE_CATALOGUE_SOURCE === 'live';

export const CATALOGUE_SOURCE = isLiveCatalogue ? 'live' : 'mock';

/** Shared live catalogue instance (one cache for the whole storefront). */
export const liveCatalogue = createLiveCatalogue();
