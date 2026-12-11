import { useEffect, useMemo, useState } from 'react';

import { useCatalogueRequest } from '../../../hooks/useCatalogueRequest.js';
import { isLiveCatalogue, liveCatalogue } from '../../../services/catalogue/source.js';

import {
  getSuggestedProducts,
  MAX_RESULTS,
  searchCatalogue,
  searchLinks,
  toSearchRow,
} from './searchCatalogue.js';

/** Typing pauses this long before the catalogue is asked (no request per keystroke). */
export const SEARCH_DEBOUNCE_MS = 300;

const IDLE = { products: [], links: [], total: 0, totalProducts: 0 };

function useMockOverlaySearch(query) {
  const results = useMemo(() => searchCatalogue(query), [query]);
  const suggested = useMemo(() => getSuggestedProducts(), []);
  return {
    status: query.trim() ? 'success' : 'idle',
    results,
    suggested,
    retry: () => {},
  };
}

function useDebounced(value, delay) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

/**
 * Live overlay search: `GET /search` with the API's relevance order (no competing local
 * ranking), debounced, the previous request abandoned whenever the query changes, an exact
 * `totalItems`. Category and collection links still come from the navigation configuration.
 */
export function useLiveOverlaySearch(query, open) {
  const trimmed = query.trim();
  const debounced = useDebounced(trimmed, SEARCH_DEBOUNCE_MS);
  const settled = debounced === trimmed;

  const response = useCatalogueRequest(
    open && debounced
      ? liveCatalogue.listing({ query: debounced, page: 1, pageSize: MAX_RESULTS })
      : null,
  );
  const suggestions = useCatalogueRequest(
    open
      ? liveCatalogue.listing({
          sort: 'featured',
          defaultSort: 'featured',
          filters: { availability: ['available'] },
          page: 1,
          pageSize: 4,
        })
      : null,
  );

  const suggested = useMemo(
    () => (suggestions.status === 'success' ? suggestions.data.items.map(toSearchRow) : []),
    [suggestions.status, suggestions.data],
  );

  if (!trimmed) return { status: 'idle', results: IDLE, suggested, retry: response.retry };
  if (!settled || response.status === 'loading' || response.status === 'idle') {
    return { status: 'loading', results: IDLE, suggested, retry: response.retry };
  }
  if (response.status === 'error') {
    return { status: 'error', results: IDLE, suggested, retry: response.retry };
  }
  const links = searchLinks(debounced).slice(0, MAX_RESULTS);
  const totalProducts = response.data.totalItems;
  return {
    status: 'success',
    results: {
      products: response.data.items.slice(0, MAX_RESULTS).map(toSearchRow),
      links,
      total: totalProducts + links.length,
      totalProducts,
    },
    suggested,
    retry: response.retry,
  };
}

export const useOverlaySearch = isLiveCatalogue ? useLiveOverlaySearch : useMockOverlaySearch;
