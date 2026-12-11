import { vi } from 'vitest';

/**
 * MOCKED API (unit tests only). Replaces `fetch` with an in-memory responder shaped like the
 * Phase 15 envelope. This is NOT a backend integration test: live tests are in `client/e2e-live/`.
 *
 * Default: `GET /auth/session` → `{ customer: null }` (signed out), so every storefront render
 * restores to a guest without network access. Any route not declared fails like a network error,
 * so an unexpected request is visible in the test.
 *
 * `routes` maps `'METHOD /path'` → handler `({ body }) => [status, payload]` or a plain
 * `[status, payload]`. `payload` is wrapped as `{ success, data | error, requestId }`.
 */
export const SAMPLE_CUSTOMER = Object.freeze({
  id: 'c0ffee0000000000000000aa',
  fullName: 'Test Customer',
  email: 'test@example.com',
  mobile: null,
  emailVerified: true,
  createdAt: '2026-12-01T00:00:00.000Z',
});

export function ok(data, status = 200) {
  return [status, { success: true, data, requestId: 'req-test' }];
}

export function fail(status, code, details) {
  return [
    status,
    {
      success: false,
      error: { code, message: `server message for ${code}`, ...(details ? { details } : {}) },
      requestId: 'req-test',
    },
  ];
}

/** Phase 17 empty account bag / wishlist (MOCKED). */
export const EMPTY_CART = Object.freeze({
  revision: 0,
  lines: [],
  valid: true,
  merchandiseSubtotalPaise: 0,
  currency: 'INR',
  limits: { lineQuantity: 10, lineCount: 50 },
});
export const EMPTY_WISHLIST = Object.freeze({ revision: 0, items: [], limit: 200 });

export function installMockApi(routes = {}) {
  const table = {
    'GET /auth/session': ok({ customer: null }),
    // Signed-in providers read the account bag and wishlist; default to empty (MOCKED).
    'GET /me/cart': ok({ cart: EMPTY_CART }),
    'GET /me/wishlist': ok({ wishlist: EMPTY_WISHLIST }),
    ...routes,
  };
  const calls = [];
  const fetchMock = vi.fn(async (url, init = {}) => {
    const method = init.method ?? 'GET';
    const path = String(url).replace(/^.*\/api\/v1/, '');
    const body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ method, path, body, credentials: init.credentials, headers: init.headers ?? {} });
    const entry = table[`${method} ${path}`];
    if (!entry) throw new TypeError(`Mock API: no route for ${method} ${path}`);
    const [status, payload] = typeof entry === 'function' ? await entry({ body }) : entry;
    return new Response(JSON.stringify(payload), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  return {
    calls,
    fetchMock,
    set(key, entry) {
      table[key] = entry;
    },
    callsTo(key) {
      const [method, path] = key.split(' ');
      return calls.filter((call) => call.method === method && call.path === path);
    },
  };
}
