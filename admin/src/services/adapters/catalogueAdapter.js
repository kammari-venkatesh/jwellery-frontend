import { createApiCatalogueAdapter } from './apiCatalogueAdapter.js';
import { createMockCatalogueAdapter } from './mockCatalogueAdapter.js';

export { createApiCatalogueAdapter, createMockCatalogueAdapter };

/** Factory selecting API vs development-only preview adapter (tests & dev helpers). */
export function createCatalogueAdapter({ mode = 'api', isProduction = true, apiClient } = {}) {
  if (!isProduction && mode === 'preview') {
    return createMockCatalogueAdapter();
  }
  return createApiCatalogueAdapter(apiClient);
}
