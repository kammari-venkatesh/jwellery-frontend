import { http as defaultHttp } from '../../http';

/**
 * Phase 16 public catalogue endpoints (Phase 19B), relative to `/api/v1`. Only the implemented
 * public reads are wrapped: `GET /products`, `/search`, `/products/:slug`, `/categories`,
 * `/categories/:slug/subcategories`, `/collections`. Admin routes are never called from the
 * storefront. Every call resolves with the full envelope `{ data, meta }` or throws `HttpError`.
 */
export function createCatalogueApi(http = defaultHttp) {
  const get = (path, params, options) => {
    const query = params instanceof URLSearchParams ? params.toString() : '';
    return http.get(query ? `${path}?${query}` : path, options);
  };
  return Object.freeze({
    listProducts: (params, options) =>
      get(params.has('q') ? '/search' : '/products', params, options),
    getProduct: (slug, options) => get(`/products/${encodeURIComponent(slug)}`, null, options),
    listCategories: (options) =>
      get('/categories', new URLSearchParams({ pageSize: '48' }), options),
    listSubcategories: (slug, options) =>
      get(
        `/categories/${encodeURIComponent(slug)}/subcategories`,
        new URLSearchParams({ pageSize: '48' }),
        options,
      ),
    listCollections: (options) =>
      get('/collections', new URLSearchParams({ pageSize: '48' }), options),
    getCollection: (slug, options) =>
      get(`/collections/${encodeURIComponent(slug)}`, null, options),
  });
}
