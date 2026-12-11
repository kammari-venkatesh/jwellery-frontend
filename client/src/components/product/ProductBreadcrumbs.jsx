import CatalogueBreadcrumbs from '../catalogue/CatalogueBreadcrumbs/CatalogueBreadcrumbs.jsx';

/**
 * Home / Category / Product, built from the catalogue's real category relationship
 * (`categorySlug` routes to the Phase 09 listing). Reuses the Phase 09 breadcrumb markup.
 */
export default function ProductBreadcrumbs({ product }) {
  const items = [
    { label: 'Home', to: '/' },
    ...(product.categorySlug
      ? [{ label: product.category, to: `/shop/${product.categorySlug}` }]
      : []),
    { label: product.name },
  ];
  return <CatalogueBreadcrumbs items={items} />;
}
