import { describe, expect, it, vi } from 'vitest';

import {
  createCatalogueAdapter,
  createMockCatalogueAdapter,
} from '../services/adapters/catalogueAdapter.js';
import {
  deriveStockStatus,
  deriveVariantOptionKey,
  formatInrFromPaise,
  isReservedAdditionalOptionName,
  isValidHttpsImageUrl,
  mapValidationDetails,
  rupeesToPaise,
} from '../utils/formatters.js';

describe('admin formatters and Phase 14/16 helpers', () => {
  it('converts INR rupees to safe integer paise and formats INR cleanly', () => {
    expect(rupeesToPaise('4500')).toBe(450000);
    expect(rupeesToPaise('1250.50')).toBe(125050);
    expect(rupeesToPaise('1299.99')).toBe(129999);
    expect(rupeesToPaise('0')).toBe(0);
    expect(rupeesToPaise('12.345')).toBeNull();
    expect(rupeesToPaise('1e5')).toBeNull();
    expect(rupeesToPaise('-10')).toBeNull();
    expect(rupeesToPaise('abc')).toBeNull();
    expect(formatInrFromPaise(18500000)).toBe('₹1,85,000');
  });

  it('enforces approvedImage HTTPS URL rules without query strings, hashes, or userinfo', () => {
    expect(isValidHttpsImageUrl('https://cdn.ayra.test/rings/solitaire.webp')).toBe(true);
    expect(isValidHttpsImageUrl('http://cdn.ayra.test/rings/solitaire.webp')).toBe(false);
    expect(isValidHttpsImageUrl('https://cdn.ayra.test/rings/solitaire.webp?w=800')).toBe(false);
    expect(isValidHttpsImageUrl('https://cdn.ayra.test/rings/solitaire.webp#crop')).toBe(false);
    expect(isValidHttpsImageUrl('https://user:pass@cdn.ayra.test/ring.webp')).toBe(false);
  });

  it('maps backend VALIDATION_ERROR details by stripping body/params/query prefixes', () => {
    expect(
      mapValidationDetails([
        { path: ['body', 'slug'], message: 'Invalid slug' },
        { path: 'body.description', message: 'Description required' },
      ]),
    ).toEqual({
      slug: 'Invalid slug',
      description: 'Description required',
    });
  });

  it('derives deterministic optionKey and flags reserved additional option names', () => {
    expect(deriveVariantOptionKey({ finish: 'Yellow-Gold-Tone ', size: ' 12', other: [] })).toBe(
      '["yellow-gold-tone","12",null,[]]',
    );
    expect(deriveVariantOptionKey({ size: '12' })).toBe('[null,"12",null,[]]');
    expect(
      deriveVariantOptionKey({
        finish: 'yellow-gold-tone',
        size: '12',
        other: [
          { name: 'placing', value: 'bezel' },
          { name: 'clasp', value: 'box' },
        ],
      }),
    ).toBe('["yellow-gold-tone","12",null,[["clasp","box"],["placing","bezel"]]]');

    expect(isReservedAdditionalOptionName('finish')).toBe(true);
    expect(isReservedAdditionalOptionName('size-uk')).toBe(true);
    expect(isReservedAdditionalOptionName('length-mm')).toBe(true);
    expect(isReservedAdditionalOptionName('clasp')).toBe(false);
  });

  it('treats missing Inventory row explicitly as missing/unavailable rather than unlimited stock', () => {
    expect(deriveStockStatus(null)).toBe('missing');
    expect(deriveStockStatus({ availableStock: 0 })).toBe('out_of_stock');
    expect(deriveStockStatus({ availableStock: 5 })).toBe('in_stock');
  });
});

describe('catalogue adapter isolation, Phase 16 contract & idempotency semantics', () => {
  it('never uses mock adapter in production mode and fails clearly without fallback', async () => {
    const failingApiClient = {
      get: vi.fn().mockRejectedValue(new Error('Network down')),
      post: vi.fn().mockRejectedValue(new Error('Backend unreachable')),
      patch: vi.fn().mockRejectedValue(new Error('Backend unreachable')),
    };

    const adapter = createCatalogueAdapter({
      mode: 'preview',
      isProduction: true,
      apiClient: failingApiClient,
    });
    expect(adapter.mode).toBe('api');
    expect(adapter.isPreview).toBe(false);

    await expect(adapter.listProducts()).rejects.toThrow('Network down');
    await expect(
      adapter.saveProduct(
        { name: 'Test', slug: 'test', description: 'desc', categoryId: 'rings' },
        { isNew: true },
      ),
    ).rejects.toThrow('Backend unreachable');
  });

  it('routes admin listing, search, strict create payloads, variants, taxonomy, and idempotent stock adjustments per Phase 16', async () => {
    const calls = [];
    const stubClient = {
      get: vi.fn(async (url) => {
        calls.push({ method: 'GET', url });
        if (url.startsWith('/admin/products?')) {
          return {
            data: {
              items: [
                {
                  id: 'p-1',
                  slug: 'halo-ring',
                  name: 'Halo Ring',
                  status: 'draft',
                  featured: false,
                  images: [],
                },
              ],
            },
            meta: { page: 1, pageSize: 8, totalItems: 1, totalPages: 1, hasNextPage: false },
          };
        }
        if (url.startsWith('/search?')) {
          return {
            data: {
              items: [{ id: 'p-2', slug: 'gold-chain', name: 'Gold Chain', pricePaise: 250000 }],
              facets: {},
            },
            meta: { page: 1, pageSize: 8, totalItems: 1, totalPages: 1, hasNextPage: false },
          };
        }
        if (url === '/admin/categories?page=1&pageSize=48') {
          return {
            data: { items: [{ slug: 'rings', name: 'Rings', status: 'active', sortOrder: 1 }] },
            meta: { hasNextPage: false },
          };
        }
        if (url.includes('/subcategories?')) {
          return {
            data: {
              items: [{ slug: 'solitaire', name: 'Solitaire', status: 'active', sortOrder: 1 }],
            },
            meta: { hasNextPage: false },
          };
        }
        return { data: { items: [] }, meta: { hasNextPage: false } };
      }),
      post: vi.fn(async (url, body, options) => {
        calls.push({ method: 'POST', url, body, options });
        if (url === '/admin/products') {
          return {
            data: {
              product: {
                id: 'p-new',
                slug: body.slug,
                name: body.name,
                status: 'draft',
                category: body.category,
              },
            },
          };
        }
        if (url.endsWith('/variants')) {
          return {
            data: {
              variant: {
                id: 'v-new',
                productId: 'p-new',
                pricePaise: body.pricePaise,
                currency: 'INR',
                saleEnabled: false,
                status: 'draft',
                options: body.options || {},
              },
            },
          };
        }
        if (url.endsWith('/adjustments')) {
          return {
            data: {
              inventory: {
                variantId: 'v-new',
                productId: 'p-new',
                initialized: true,
                availableStock: 10,
                reservedStock: 0,
                totalStock: 10,
                stockStatus: 'in_stock',
              },
            },
          };
        }
        return {
          data: {
            category: { slug: body.slug, name: body.name, status: 'draft' },
            subcategory: { slug: body.slug, name: body.name, status: 'draft' },
            collection: { slug: body.slug, name: body.name, status: 'draft' },
          },
        };
      }),
      patch: vi.fn(async (url, body) => {
        calls.push({ method: 'PATCH', url, body });
        return {
          data: {
            variant: {
              id: 'v-new',
              productId: 'p-new',
              pricePaise: 450000,
              currency: 'INR',
              saleEnabled: Boolean(body.saleEnabled),
              status: body.status || 'active',
              options: {},
            },
            product: { id: 'p-new', status: body.status || 'active', slug: 'halo-ring' },
          },
        };
      }),
    };

    const adapter = createCatalogueAdapter({
      mode: 'api',
      isProduction: true,
      apiClient: stubClient,
    });

    const adminList = await adapter.listProducts({ status: 'draft', page: 1, pageSize: 8 });
    expect(adminList.items[0].publicId).toBe('p-1');
    expect(stubClient.get).toHaveBeenCalledWith(
      '/admin/products?page=1&pageSize=8&status=draft',
      expect.any(Object),
    );

    const searchRes = await adapter.listProducts({
      q: 'chain',
      sort: 'priceAsc',
      page: 1,
      pageSize: 8,
    });
    expect(searchRes.items[0].priceFromPaise).toBe(250000);
    expect(stubClient.get).toHaveBeenCalledWith(
      '/search?page=1&pageSize=8&q=chain&sort=price-asc',
      expect.any(Object),
    );

    await adapter.saveProduct(
      {
        name: 'Nova Band',
        slug: 'nova-band',
        description: 'Minimal polished gold-tone band.',
        categoryId: 'rings',
        subcategoryId: 'solitaire',
        baseMaterial: '',
        plating: '18k gold-tone plating',
        decorativeStones: [{ label: 'cubic zirconia', color: '', shape: 'round' }],
        specificationsVerified: true,
        images: [{ url: 'https://cdn.ayra.test/nova.webp', alt: 'Nova band', role: 'primary' }],
        status: 'draft',
      },
      { isNew: true },
    );

    const postCall = calls.find((c) => c.method === 'POST' && c.url === '/admin/products');
    expect(postCall.body).not.toHaveProperty('status');
    expect(postCall.body).not.toHaveProperty('baseMaterial');
    expect(postCall.body.decorativeStones).toEqual([{ label: 'cubic zirconia', shape: 'round' }]);

    await adapter.saveVariant(
      {
        productId: 'p-new',
        options: { finish: 'gold-tone', size: null, lengthMm: null, other: [] },
        pricePaise: 450000,
        status: 'active',
        saleEnabled: true,
      },
      { isNew: true },
    );

    const varPost = calls.find(
      (c) => c.method === 'POST' && c.url === '/admin/products/p-new/variants',
    );
    expect(varPost.body.options).toEqual({ finish: 'gold-tone' });
    expect(varPost.body).not.toHaveProperty('status');
    expect(varPost.body).not.toHaveProperty('saleEnabled');
    const varPatch = calls.find(
      (c) => c.method === 'PATCH' && c.url === '/admin/products/p-new/variants/v-new',
    );
    expect(varPatch.body).toEqual({ status: 'active', saleEnabled: true });

    await adapter.adjustInventory({
      variantId: 'v-new',
      delta: 10,
      reason: 'Initial opening stock',
      idempotencyKey: 'p18b-key-12345678',
    });
    const adjCall = calls.find(
      (c) => c.method === 'POST' && c.url === '/admin/inventory/v-new/adjustments',
    );
    expect(adjCall.body).toEqual({ delta: 10, reason: 'Initial opening stock' });
    expect(adjCall.options).toEqual({ headers: { 'Idempotency-Key': 'p18b-key-12345678' } });
  });

  it('filters, sorts, paginates, and guards duplicates and idempotency deterministically in preview adapter', async () => {
    const mock = createMockCatalogueAdapter();
    const page1 = await mock.listProducts({ pageSize: 5, page: 1, sort: 'priceAsc' });
    expect(page1.items).toHaveLength(5);
    expect(page1.meta.hasNextPage).toBe(true);

    // Duplicate optionKey detection
    await expect(
      mock.saveVariant(
        {
          publicId: 'dup-var',
          productId: 'demo-ring-01',
          options: { finish: 'yellow-gold-tone', size: '12', lengthMm: null, other: [] },
          pricePaise: 100000,
        },
        { isNew: true },
      ),
    ).rejects.toThrow(/Duplicate option combination/i);

    // Idempotent replay & mismatch protection in preview adapter
    const [firstVar] = await mock.listVariants('demo-ring-01');
    const first = await mock.adjustInventory({
      variantId: firstVar.publicId,
      delta: 2,
      reason: 'Audit top-up',
      idempotencyKey: 'preview-key-1234',
    });
    const replay = await mock.adjustInventory({
      variantId: firstVar.publicId,
      delta: 2,
      reason: 'Audit top-up',
      idempotencyKey: 'preview-key-1234',
    });
    expect(replay.inventory.availableStock).toBe(first.inventory.availableStock);

    await expect(
      mock.adjustInventory({
        variantId: firstVar.publicId,
        delta: 5,
        reason: 'Different delta same key',
        idempotencyKey: 'preview-key-1234',
      }),
    ).rejects.toThrow(/Idempotency-Key/i);
  });

  it('distinguishes omitted bestsellerRank vs explicit null, assignment, change, and invalid ranks', async () => {
    const sentBodies = [];
    const stubClient = {
      get: vi.fn(),
      post: vi.fn(async (_url, body) => {
        sentBodies.push({ method: 'POST', body });
        return {
          data: {
            product: {
              id: 'p-rank',
              slug: body.slug,
              name: body.name,
              bestsellerRank: body.bestsellerRank ?? null,
            },
          },
        };
      }),
      patch: vi.fn(async (_url, body) => {
        sentBodies.push({ method: 'PATCH', body });
        return {
          data: {
            product: {
              id: 'p-rank',
              slug: 'rank-ring',
              name: body.name,
              bestsellerRank: body.bestsellerRank === undefined ? 5 : body.bestsellerRank,
            },
          },
        };
      }),
    };

    const api = createCatalogueAdapter({ mode: 'api', isProduction: true, apiClient: stubClient });

    // Create unranked with explicit null vs omitted
    await api.saveProduct(
      { name: 'R1', slug: 'r1', description: 'desc', categoryId: 'rings', bestsellerRank: null },
      { isNew: true },
    );
    expect(sentBodies[0].body).toHaveProperty('bestsellerRank', null);

    await api.saveProduct(
      { name: 'R2', slug: 'r2', description: 'desc', categoryId: 'rings' },
      { isNew: true },
    );
    expect(sentBodies[1].body).not.toHaveProperty('bestsellerRank');

    // Assign rank 3 via PATCH
    await api.saveProduct(
      {
        publicId: 'p-rank',
        name: 'R1',
        slug: 'r1',
        description: 'desc',
        categoryId: 'rings',
        bestsellerRank: 3,
      },
      { isNew: false, existingProduct: { id: 'p-rank', status: 'draft', bestsellerRank: null } },
    );
    expect(sentBodies[2].body).toHaveProperty('bestsellerRank', 3);

    // Change rank to 5 via PATCH
    await api.saveProduct(
      {
        publicId: 'p-rank',
        name: 'R1',
        slug: 'r1',
        description: 'desc',
        categoryId: 'rings',
        bestsellerRank: 5,
      },
      { isNew: false, existingProduct: { id: 'p-rank', status: 'draft', bestsellerRank: 3 } },
    );
    expect(sentBodies[3].body).toHaveProperty('bestsellerRank', 5);

    // Preserve existing rank by omitting field on PATCH
    await api.saveProduct(
      {
        publicId: 'p-rank',
        name: 'R1 Updated',
        slug: 'r1',
        description: 'desc',
        categoryId: 'rings',
      },
      { isNew: false, existingProduct: { id: 'p-rank', status: 'draft', bestsellerRank: 5 } },
    );
    expect('bestsellerRank' in sentBodies[4].body).toBe(false);

    // Explicitly clear rank with null on PATCH (and via '' when previously ranked)
    await api.saveProduct(
      {
        publicId: 'p-rank',
        name: 'R1',
        slug: 'r1',
        description: 'desc',
        categoryId: 'rings',
        bestsellerRank: null,
      },
      { isNew: false, existingProduct: { id: 'p-rank', status: 'draft', bestsellerRank: 5 } },
    );
    expect(sentBodies[5].body).toHaveProperty('bestsellerRank', null);

    await api.saveProduct(
      {
        publicId: 'p-rank',
        name: 'R1',
        slug: 'r1',
        description: 'desc',
        categoryId: 'rings',
        bestsellerRank: '',
      },
      { isNew: false, existingProduct: { id: 'p-rank', status: 'draft', bestsellerRank: 5 } },
    );
    expect(sentBodies[6].body).toHaveProperty('bestsellerRank', null);

    // Preview adapter parity: preserve omitted vs clear explicit null + reject invalid ranks
    const mock = createMockCatalogueAdapter();
    const assigned = await mock.saveProduct(
      {
        publicId: 'demo-ring-01',
        slug: 'aurelia-solitaire-ring',
        name: 'Aurelia',
        description: 'desc',
        categoryId: 'cat-rings',
        bestsellerRank: 4,
      },
      { isNew: false },
    );
    expect(assigned.product.bestsellerRank).toBe(4);

    const preserved = await mock.saveProduct(
      {
        publicId: 'demo-ring-01',
        slug: 'aurelia-solitaire-ring',
        name: 'Aurelia Edited',
        description: 'desc',
        categoryId: 'cat-rings',
      },
      { isNew: false },
    );
    expect(preserved.product.bestsellerRank).toBe(4);

    const cleared = await mock.saveProduct(
      {
        publicId: 'demo-ring-01',
        slug: 'aurelia-solitaire-ring',
        name: 'Aurelia',
        description: 'desc',
        categoryId: 'cat-rings',
        bestsellerRank: null,
      },
      { isNew: false },
    );
    expect(cleared.product.bestsellerRank).toBeNull();

    for (const invalidRank of [0, -2, 1.5]) {
      await expect(
        mock.saveProduct(
          {
            publicId: 'demo-ring-01',
            slug: 'aurelia-solitaire-ring',
            name: 'Aurelia',
            description: 'desc',
            categoryId: 'cat-rings',
            bestsellerRank: invalidRank,
          },
          { isNew: false },
        ),
      ).rejects.toThrow(/positive safe integer/i);
    }
  });
});
