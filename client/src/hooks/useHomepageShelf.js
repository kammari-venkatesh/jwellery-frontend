import { isLiveCatalogue, liveCatalogue } from '../services/catalogue/source.js';

import { useCatalogueRequest } from './useCatalogueRequest.js';

function useFixtureShelf(config) {
  return { status: 'success', products: config.products };
}

/**
 * Live homepage shelf (`config.live`: scope, sort, page size, optional `rankingSource`). While
 * loading, placeholder cards keep the section's height; an empty result (no new arrivals, or no
 * editorial ranking configured) or a failed request hides the section rather than inventing
 * pieces. The API's order is kept as returned and nothing is padded to `pageSize`. When the
 * shelf names a `rankingSource`, a response that does not confirm it is treated as empty.
 */
export function useLiveShelf(config) {
  const spec = config.live;
  const response = useCatalogueRequest(
    spec
      ? liveCatalogue.listing({
          scope: spec.scope,
          sort: spec.sort,
          defaultSort: spec.sort,
          page: 1,
          pageSize: spec.pageSize,
        })
      : null,
  );
  if (response.status === 'loading') {
    return {
      status: 'loading',
      products: Array.from({ length: Math.min(spec.pageSize, 4) }, (_, index) => ({
        id: `placeholder-${index}`,
        placeholder: true,
      })),
    };
  }
  const confirmed = !spec.rankingSource || response.data?.rankingSource === spec.rankingSource;
  if (response.status === 'success' && confirmed && response.data.items.length > 0) {
    return { status: 'success', products: response.data.items };
  }
  return { status: response.status === 'error' ? 'error' : 'empty', products: [] };
}

export const useHomepageShelf = isLiveCatalogue ? useLiveShelf : useFixtureShelf;
