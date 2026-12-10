import { useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';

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
import { pageTitle } from '../../config/brand.js';
import { resolveListingContext } from '../../config/listingConfigs.js';
import { useCatalogueDiscovery } from '../../hooks/useCatalogueDiscovery.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { applyBaseContext, serializeCatalogueSearchParams } from '../../services/catalogue';
import { listAllCatalogueProducts } from '../../services/catalogue';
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
    previewFilterCount,
  } = useCatalogueDiscovery(context);

  const contextProducts = useMemo(
    () => applyBaseContext(listAllCatalogueProducts(), context.baseFilter),
    [context.baseFilter],
  );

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

  const isLoadingDemo = import.meta.env.DEV && demoState === 'loading';
  const isErrorDemo = demoState === 'error';

  const statusAnnouncement = isErrorDemo
    ? 'Unable to load catalogue pieces.'
    : `${result.totalCount} ${result.totalCount === 1 ? 'piece' : 'pieces'} shown`;

  return (
    <div className={styles.page} data-testid="product-listing-page">
      <title>{pageTitle(titleLabel)}</title>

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
        totalCount={result.totalCount}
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

              {isErrorDemo ? (
                <CatalogueEmptyState
                  isError
                  title="Unable to load pieces."
                  description="Something interrupted this catalogue view. Try again or return to the main collection."
                  onRetry={handleClearErrorState}
                />
              ) : isLoadingDemo ? (
                <ListingProductGrid products={[]} loading skeletonCount={8} />
              ) : result.totalCount === 0 ? (
                <CatalogueEmptyState
                  title={
                    context.mode === 'search' && state.query
                      ? `No pieces match “${state.query}”.`
                      : 'No pieces found.'
                  }
                  description={
                    result.activeFilterCount > 0
                      ? 'Try adjusting or clearing your filters to explore more jewellery.'
                      : 'Try exploring all jewellery or choosing another signature collection.'
                  }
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
        contextProducts={contextProducts}
        locked={{ category: context.lockedCategory, subcategory: context.lockedSubcategory }}
        previewCount={previewFilterCount}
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
