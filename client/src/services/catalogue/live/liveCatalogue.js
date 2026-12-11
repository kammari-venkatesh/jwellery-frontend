import { HTTP_ERROR_CODES, HttpError } from '../../http';
import { rememberProductRefs } from '../productRefs.js';
import { createRequestCache } from '../requestCache.js';

import { createCatalogueApi } from './catalogueApi.js';
import {
  mapListingMeta,
  mapProductCard,
  mapProductDetail,
  toListingParams,
} from './mapCatalogue.js';

/**
 * Live catalogue reads (Phase 19B): request keys, de-duplicated loads through a bounded cache,
 * DTO mapping. Components never call this directly; hooks in `hooks/useCatalogue*` do.
 *
 * Cache policy: listing and product responses are fresh for 60 s (max 60 entries); failures
 * are never cached; a missing product (404) is cached as `null` for the same window.
 */
export function createLiveCatalogue({
  api = createCatalogueApi(),
  cache = createRequestCache(),
} = {}) {
  function listing(request) {
    const params = toListingParams(request);
    const key = `list:${params.toString()}`;
    return {
      key,
      peek: () => cache.get(key),
      load: () =>
        cache.load(key, async (signal) => {
          const { data, meta } = await api.listProducts(params, { signal });
          const items = (Array.isArray(data?.items) ? data.items : [])
            .map(mapProductCard)
            .filter(Boolean);
          rememberProductRefs(items);
          return Object.freeze({
            items,
            facets: data?.facets && typeof data.facets === 'object' ? data.facets : {},
            ...mapListingMeta(meta, items.length, request),
          });
        }),
    };
  }

  function product(slug) {
    const key = `product:${slug}`;
    return {
      key,
      peek: () => cache.get(key),
      load: () =>
        cache.load(key, async (signal) => {
          try {
            const { data } = await api.getProduct(slug, { signal });
            const detail = mapProductDetail(data?.product);
            if (detail) rememberProductRefs([detail.product]);
            return detail;
          } catch (error) {
            if (error instanceof HttpError && error.code === HTTP_ERROR_CODES.NOT_FOUND) {
              return null;
            }
            throw error;
          }
        }),
    };
  }

  function collectionStatus(slug) {
    const key = `collection:${slug}`;
    return {
      key,
      peek: () => cache.get(key),
      load: () =>
        cache.load(key, async (signal) => {
          try {
            await api.getCollection(slug, { signal });
            return 'found';
          } catch (error) {
            if (error instanceof HttpError && error.code === HTTP_ERROR_CODES.NOT_FOUND) {
              return 'not_found';
            }
            throw error;
          }
        }),
    };
  }

  return Object.freeze({ listing, product, collectionStatus, cache });
}
