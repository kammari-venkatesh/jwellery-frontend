import { useMemo, useState } from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router';

import {
  ActiveFilters,
  CatalogueEmptyState,
  CategoryIntroduction,
  FilterSidebar,
  ListingProductGrid,
  ListingToolbar,
  LoadMoreProducts,
  MobileFilterDrawer,
  SubcategoryNavigation,
} from '../../components/catalogue';
import styles from '../../components/catalogue/catalogue.module.css';
import { ProductQuickView } from '../../components/commerce';
import { Container } from '../../components/layout';
import PageMeta from '../../components/seo/PageMeta.jsx';
import { ROBOTS_NOINDEX_FOLLOW } from '../../config/site.js';
import { resolveListingContext } from '../../config/listingConfigs.js';
import { useCatalogueDiscovery } from '../../hooks/useCatalogueDiscovery.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import {
  describeListingError,
  resolveListingEmptyState,
} from '../../services/catalogue/catalogueMessages.js';
import { serializeCatalogueSearchParams } from '../../services/catalogue/urlState.js';
import { findStaticSeo, listingRobots } from '../../seo/routeSeo.js';
import { breadcrumbJsonLd, itemListJsonLd } from '../../seo/structuredData.js';
import { useWishlist } from '../../state/wishlistStore.js';

/**
 * Shared Phase 09 Product Discovery Page powering:
 *   /shop, /shop/:category, /shop/:category/:subcategory,
 *   /new-arrivals, /bestsellers,
 *   /collections, /collections/:slug,
 *   /occasions/:slug, /gifting, /gifting/:slug, and /search?q=...
 */
export default function ProductListingPage({ routeType = 'category' }) {
  const { category, subcategory, slug } = useParams();
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawQuery = searchParams.get('q') ?? '';
  const demoState = searchParams.get('state');

  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const { isWishlisted, setWishlisted } = useWishlist();

  const context = useMemo(
    () =>
      resolveListingContext({
        routeType,
        category,
        subcategory,
        slug,
        searchQuery: rawQuery,
      }),
    [routeType, category, subcategory, slug, rawQuery],
  );

  const {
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
  } = useCatalogueDiscovery(context);

  const subcategoryQuerySuffix = useMemo(() => {
    const serialized = serializeCatalogueSearchParams({
      filters: { ...state.filters, subcategories: [] },
      sort: state.sort,
      defaultSort: context.defaultSort,
      page: 1,
    });
    return serialized.toString();
  }, [state.filters, state.sort, context.defaultSort]);

  const handleToggleFilters = () => {
    if (isDesktop) {
      setDesktopFiltersOpen((open) => !open);
    } else {
      setMobileDrawerOpen(true);
    }
  };

  const handleClearErrorState = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('state');
      return next;
    });
  };

  const titleLabel =
    context.mode === 'search' && state.query
      ? `Search: ${state.query}`
      : context.heading.replace(/\.$/, '');

  // Search results, unknown slugs (soft 404 in a single-page app) and any filtered, sorted or
  // paged view are noindex; the canonical is always the clean listing path.
  const canonicalPath = pathname.replace(/\/+$/, '') || '/';
  const staticSeo = findStaticSeo(canonicalPath);
  const robots =
    context.mode === 'search' || context.unknownContext || !staticSeo
      ? ROBOTS_NOINDEX_FOLLOW
      : listingRobots(searchParams);

  // `?state=` previews the loading and error designs in development only.
  const isLoadingDemo = import.meta.env.DEV && demoState === 'loading';
  const isErrorDemo = import.meta.env.DEV && demoState === 'error';
  const isLoading = isLoadingDemo || result.status === 'loading';
  const isError = isErrorDemo || result.status === 'error';
  const handleRetry = isErrorDemo ? handleClearErrorState : result.retry;

  const errorMessage = useMemo(
    () => (isError ? describeListingError(isErrorDemo ? null : result.error) : null),
    [isError, isErrorDemo, result.error],
  );
  const emptyMessage = useMemo(
    () =>
      !isError && !isLoading && result.totalCount === 0
        ? resolveListingEmptyState({
            context,
            query: state.query,
            activeFilterCount: result.activeFilterCount,
            collectionStatus: result.collectionStatus,
          })
        : null,
    [
      isError,
      isLoading,
      result.totalCount,
      result.activeFilterCount,
      result.collectionStatus,
      context,
      state.query,
    ],
  );

  let statusAnnouncement;
  if (isError) statusAnnouncement = 'Unable to load catalogue pieces.';
  else if (isLoading) statusAnnouncement = 'Loading pieces…';
  else if (emptyMessage) statusAnnouncement = emptyMessage.title;
  else {
    statusAnnouncement = `${result.totalCount} ${result.totalCount === 1 ? 'piece' : 'pieces'} found`;
  }

  return (
    <div className={styles.page} data-testid="product-listing-page">
      <PageMeta
        title={titleLabel}
        description={staticSeo?.description ?? context.description}
        path={context.mode === 'search' ? null : canonicalPath}
        robots={robots}
        jsonLd={
          context.mode === 'search' || context.unknownContext
            ? null
            : [
                breadcrumbJsonLd(context.breadcrumbs, canonicalPath),
                result.status === 'success' ? itemListJsonLd(result.items) : null,
              ]
        }
      />

      <CategoryIntroduction
        context={context}
        searchQuery={state.query}
        onSearchSubmit={setSearchQuery}
      />

      <SubcategoryNavigation
        items={context.subcategories}
        activeSlug={context.lockedSubcategory}
        categoryLabel={context.heading}
        querySuffix={subcategoryQuerySuffix}
      />

      <ListingToolbar
        isDesktop={isDesktop}
        filtersOpen={isDesktop ? desktopFiltersOpen : mobileDrawerOpen}
        onToggleFilters={handleToggleFilters}
        activeFilterCount={result.activeFilterCount}
        visibleCount={result.visibleCount}
        totalCount={isLoading || isError ? null : result.totalCount}
        sort={state.sort}
        onSortChange={setSort}
      />

      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {statusAnnouncement}
      </p>

      <div className={styles.bodyWrap}>
        <Container size="wide">
          <div
            className={styles.catalogLayout}
            data-sidebar-open={Boolean(isDesktop && desktopFiltersOpen)}
          >
            <FilterSidebar
              open={Boolean(isDesktop && desktopFiltersOpen)}
              facetGroups={result.facetGroups}
              busy={result.facetsBusy}
              minPrice={state.filters.minPrice}
              maxPrice={state.filters.maxPrice}
              onToggleOption={toggleFilter}
              onApplyPrice={setPriceRange}
            />

            <div className={styles.resultsColumn}>
              <ActiveFilters
                tokens={result.activeTokens}
                onRemoveToken={removeFilterToken}
                onClearAll={clearFilters}
              />

              {isError ? (
                <CatalogueEmptyState
                  isError
                  title={errorMessage.title}
                  description={errorMessage.description}
                  onRetry={handleRetry}
                />
              ) : isLoading ? (
                <ListingProductGrid products={[]} loading skeletonCount={8} />
              ) : result.totalCount === 0 ? (
                <CatalogueEmptyState
                  title={emptyMessage.title}
                  description={emptyMessage.description}
                  hasActiveFilters={result.activeFilterCount > 0}
                  onClearFilters={clearFilters}
                />
              ) : (
                <>
                  <ListingProductGrid
                    products={result.items}
                    isWishlisted={isWishlisted}
                    onWishlistToggle={setWishlisted}
                    onQuickView={setQuickViewProduct}
                    label={`${context.heading} pieces`}
                  />

                  <LoadMoreProducts
                    visibleCount={result.visibleCount}
                    totalCount={result.totalCount}
                    hasMore={result.hasMore}
                    loading={result.loadingMore}
                    error={Boolean(result.loadMoreError)}
                    onLoadMore={loadMore}
                  />
                </>
              )}
            </div>
          </div>
        </Container>
      </div>

      <MobileFilterDrawer
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        committedFilters={state.filters}
        context={context}
        query={state.query}
        onApply={applyFilters}
      />

      <ProductQuickView
        product={quickViewProduct}
        showCompareAt={false}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
