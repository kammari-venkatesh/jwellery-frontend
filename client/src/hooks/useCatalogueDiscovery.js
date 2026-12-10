import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router';

import {
  countMatchingProducts,
  EMPTY_FILTERS,
  PAGE_SIZE,
  parseCatalogueSearchParams,
  queryCatalogue,
  serializeCatalogueSearchParams,
} from '../services/catalogue';

/**
 * Unifies React Router search parameters with memoized catalogue querying,
 * filtering (OR within group, AND across groups), sorting, search, and Load More pagination.
 */
export function useCatalogueDiscovery(context) {
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  // Tracks the latest serialized query across rapid back-to-back updates before React Router commits.
  const pendingQueryRef = useRef(null);

  useEffect(() => {
    pendingQueryRef.current = null;
  }, [pathname]);

  useEffect(() => {
    if (pendingQueryRef.current !== null && searchParams.toString() === pendingQueryRef.current) {
      pendingQueryRef.current = null;
    }
  }, [searchParams]);

  const state = useMemo(
    () => parseCatalogueSearchParams(searchParams, { defaultSort: context.defaultSort }),
    [searchParams, context.defaultSort],
  );

  const commitState = useCallback(
    (updater, { preventScrollReset = true } = {}) => {
      setSearchParams(
        (prev) => {
          const base = pendingQueryRef.current !== null ? pendingQueryRef.current : prev;
          const current = parseCatalogueSearchParams(base, { defaultSort: context.defaultSort });
          const next = updater(current);
          const serialized = serializeCatalogueSearchParams({
            ...next,
            defaultSort: context.defaultSort,
          });
          pendingQueryRef.current = serialized.toString();
          return serialized;
        },
        { preventScrollReset },
      );
    },
    [setSearchParams, context.defaultSort],
  );

  const result = useMemo(
    () =>
      queryCatalogue({
        baseFilter: context.baseFilter,
        locked: {
          category: context.lockedCategory,
          subcategory: context.lockedSubcategory,
        },
        query: state.query,
        filters: state.filters,
        sort: state.sort,
        defaultSort: context.defaultSort,
        page: state.page,
        pageSize: PAGE_SIZE,
      }),
    [context, state.query, state.filters, state.sort, state.page],
  );

  const toggleFilter = useCallback(
    (groupKey, value) => {
      commitState((current) => {
        const list = current.filters[groupKey] ?? [];
        const exists = list.includes(value);
        const nextList = exists ? list.filter((v) => v !== value) : [...list, value];
        return {
          ...current,
          filters: { ...current.filters, [groupKey]: nextList },
          page: 1,
        };
      });
    },
    [commitState],
  );

  const setPriceRange = useCallback(
    (minPrice, maxPrice) => {
      commitState((current) => ({
        ...current,
        filters: {
          ...current.filters,
          minPrice: Number.isFinite(minPrice) ? minPrice : null,
          maxPrice: Number.isFinite(maxPrice) ? maxPrice : null,
        },
        page: 1,
      }));
    },
    [commitState],
  );

  const applyFilters = useCallback(
    (nextFilters) => {
      commitState((current) => ({
        ...current,
        filters: nextFilters,
        page: 1,
      }));
    },
    [commitState],
  );

  const removeFilterToken = useCallback(
    (token) => {
      commitState((current) => {
        if (token.groupKey === 'price') {
          return {
            ...current,
            filters: { ...current.filters, minPrice: null, maxPrice: null },
            page: 1,
          };
        }
        const list = current.filters[token.groupKey] ?? [];
        return {
          ...current,
          filters: {
            ...current.filters,
            [token.groupKey]: list.filter((v) => v !== token.value),
          },
          page: 1,
        };
      });
    },
    [commitState],
  );

  const clearFilters = useCallback(() => {
    commitState((current) => ({
      ...current,
      filters: EMPTY_FILTERS,
      page: 1,
    }));
  }, [commitState]);

  const setSort = useCallback(
    (nextSort) => {
      commitState((current) => ({
        ...current,
        sort: nextSort,
        page: 1,
      }));
    },
    [commitState],
  );

  const setSearchQuery = useCallback(
    (nextQuery) => {
      commitState((current) => ({
        ...current,
        query: nextQuery,
        page: 1,
      }));
    },
    [commitState],
  );

  const loadMore = useCallback(() => {
    commitState((current) => ({
      ...current,
      page: current.page + 1,
    }));
  }, [commitState]);

  const previewFilterCount = useCallback(
    (draftFilters) =>
      countMatchingProducts({
        baseFilter: context.baseFilter,
        query: state.query,
        filters: draftFilters,
      }),
    [context.baseFilter, state.query],
  );

  return {
    state,
    result,
    toggleFilter,
    setPriceRange,
    applyFilters,
    removeFilterToken,
    clearFilters,
    setSort,
    setSearchQuery,
    loadMore,
    previewFilterCount,
  };
}
