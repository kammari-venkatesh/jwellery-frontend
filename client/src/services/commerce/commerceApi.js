import { http as defaultHttp } from '../http/index.js';

/**
 * Phase 17 customer commerce adapter: the exact endpoints and request bodies of
 * `backend/docs/PHASE17_API_CONTRACT.md` (mapping in `docs/PHASE19C_IMPLEMENTATION_PLAN.md`).
 * Same-origin cookie session (Phase 19A client); no token or price is ever sent. Responses are
 * normalised defensively (`normalize*`) so a malformed record can never reach the UI as fact.
 *
 * Commercial order placement, payment, cancellation and refunds are deliberately absent.
 */
const LINE_STATUSES = new Set(['available', 'quantity-unavailable', 'unavailable', 'removed']);
const SAVED_STATUSES = new Set(['available', 'sold-out', 'unavailable', 'archived', 'removed']);
const ID = /^[a-z0-9]+(?:-+[a-z0-9]+)*$/;
const isId = (value) => typeof value === 'string' && value.length <= 160 && ID.test(value);
const paise = (value) => (Number.isSafeInteger(value) && value >= 0 ? value : null);
const count = (value) => (Number.isSafeInteger(value) && value >= 0 ? value : 0);
const enc = encodeURIComponent;

export function normalizeCartLine(line) {
  if (!line || !isId(line.productId) || !isId(line.variantId)) return null;
  if (!Number.isSafeInteger(line.quantity) || line.quantity < 1) return null;
  const status = LINE_STATUSES.has(line.status) ? line.status : 'unavailable';
  return {
    productId: line.productId,
    variantId: line.variantId,
    quantity: line.quantity,
    status,
    unitPricePaise: paise(line.unitPricePaise),
    availableQuantity: count(line.availableQuantity),
  };
}

export function normalizeCart(cart) {
  if (!cart || typeof cart !== 'object' || !Array.isArray(cart.lines)) {
    throw new TypeError('Unexpected bag response');
  }
  const lines = cart.lines.map(normalizeCartLine).filter(Boolean);
  return {
    revision: count(cart.revision),
    lines,
    valid: cart.valid === true && lines.length === cart.lines.length,
    merchandiseSubtotalPaise: paise(cart.merchandiseSubtotalPaise),
    currency: cart.currency === 'INR' ? 'INR' : null,
    limits: {
      lineQuantity: count(cart.limits?.lineQuantity) || 10,
      lineCount: count(cart.limits?.lineCount) || 50,
    },
  };
}

export function normalizeWishlist(wishlist) {
  if (!wishlist || typeof wishlist !== 'object' || !Array.isArray(wishlist.items)) {
    throw new TypeError('Unexpected wishlist response');
  }
  const items = wishlist.items
    .filter((item) => item && isId(item.productId))
    .map((item) => ({
      productId: item.productId,
      addedAt: typeof item.addedAt === 'string' ? item.addedAt : null,
      status: SAVED_STATUSES.has(item.status) ? item.status : 'unavailable',
      product:
        item.product && isId(item.product.slug) && typeof item.product.name === 'string'
          ? { id: item.productId, slug: item.product.slug, name: item.product.name }
          : null,
    }));
  return { revision: count(wishlist.revision), items, limit: count(wishlist.limit) || 200 };
}

const ADDRESS_FIELDS = ['fullName', 'mobile', 'line1', 'line2', 'city', 'state', 'pinCode'];
export function normalizeAddresses(data) {
  if (!data || !Array.isArray(data.addresses)) throw new TypeError('Unexpected address response');
  return {
    revision: count(data.revision),
    addresses: data.addresses
      .filter((item) => item && typeof item.id === 'string')
      .map((item) => ({
        id: item.id,
        ...Object.fromEntries(
          ADDRESS_FIELDS.map((field) => [
            field,
            typeof item[field] === 'string' ? item[field] : '',
          ]),
        ),
        country: item.country === 'IN' ? 'IN' : '',
        isDefault: item.isDefault === true,
      })),
  };
}

export function normalizeQuote(quote) {
  if (!quote || typeof quote !== 'object' || !Array.isArray(quote.lines)) {
    throw new TypeError('Unexpected checkout response');
  }
  const totals = quote.totals ?? {};
  return {
    status: ['invalid', 'incomplete', 'payable'].includes(quote.status) ? quote.status : 'invalid',
    // A payable quote exists only in the isolated sandbox; the storefront never acts on it.
    payable: false,
    lines: quote.lines.map(normalizeCartLine).filter(Boolean),
    valid: quote.valid === true,
    blockers: Array.isArray(quote.blockers)
      ? quote.blockers.filter((code) => typeof code === 'string')
      : [],
    totals: {
      merchandiseSubtotalPaise: paise(totals.merchandiseSubtotalPaise),
      shippingPaise: paise(totals.shippingPaise),
      taxPaise: paise(totals.taxPaise),
      discountPaise: paise(totals.discountPaise),
      payablePaise: paise(totals.payablePaise),
      currency: totals.currency === 'INR' ? 'INR' : null,
    },
  };
}

const ORDER_TOTAL_FIELDS = [
  'merchandiseSubtotalPaise',
  'shippingPaise',
  'taxPaise',
  'discountPaise',
  'payablePaise',
];
function normalizeTotals(totals = {}) {
  return {
    ...Object.fromEntries(ORDER_TOTAL_FIELDS.map((field) => [field, paise(totals[field])])),
    currency: totals.currency === 'INR' ? 'INR' : null,
  };
}
const text = (value) => (typeof value === 'string' ? value : null);
export function normalizeOrderSummary(order) {
  if (!order || typeof order.id !== 'string') return null;
  return {
    id: order.id,
    placedAt: text(order.placedAt),
    orderState: text(order.orderState),
    paymentState: text(order.paymentState),
    fulfilmentState: text(order.fulfilmentState),
    refundState: text(order.refundState),
    totals: normalizeTotals(order.totals),
    sandbox: order.sandbox === true,
  };
}
export function normalizeOrderDetail(order) {
  const summary = normalizeOrderSummary(order);
  if (!summary) throw new TypeError('Unexpected order response');
  return {
    ...summary,
    // Immutable purchase snapshots: names and prices as bought, never re-resolved.
    lines: (Array.isArray(order.lines) ? order.lines : []).map((line) => ({
      productId: text(line.productId),
      variantId: text(line.variantId),
      productName: text(line.productName),
      slug: text(line.slug),
      sku: text(line.sku),
      quantity: count(line.quantity),
      unitPricePaise: paise(line.unitPricePaise),
      lineSubtotalPaise: paise(line.lineSubtotalPaise),
    })),
    shipment: order.shipment && typeof order.shipment === 'object' ? order.shipment : null,
    deliveryAddress:
      order.deliveryAddress && typeof order.deliveryAddress === 'object'
        ? order.deliveryAddress
        : null,
  };
}

/** Identity and quantity only — never prices, names or browser-only storage fields. */
const lineBody = ({ productId, variantId, quantity }) => ({ productId, variantId, quantity });

export function createCommerceApi(http = defaultHttp) {
  const cart = async (promise) => normalizeCart((await promise).data?.cart);
  const wishlist = async (promise) => normalizeWishlist((await promise).data?.wishlist);
  const addresses = async (promise) => normalizeAddresses((await promise).data);
  return {
    getCart: (options) => cart(http.get('/me/cart', options)),
    addCartLine: (line) => cart(http.post('/me/cart/items', lineBody(line))),
    setCartQuantity: (variantId, quantity) =>
      cart(http.patch(`/me/cart/items/${enc(variantId)}`, { quantity })),
    removeCartLine: (variantId) => cart(http.delete(`/me/cart/items/${enc(variantId)}`)),
    async mergeCart(lines, key) {
      const payload = await http.post(
        '/me/cart/merge',
        { lines: lines.map(lineBody) },
        { headers: { 'Idempotency-Key': key } },
      );
      return {
        cart: normalizeCart(payload.data?.cart),
        acknowledgements: Array.isArray(payload.data?.cart?.acknowledgements)
          ? payload.data.cart.acknowledgements
          : [],
      };
    },

    getWishlist: (options) => wishlist(http.get('/me/wishlist', options)),
    saveProduct: (productId) => wishlist(http.put(`/me/wishlist/items/${enc(productId)}`)),
    unsaveProduct: (productId) => wishlist(http.delete(`/me/wishlist/items/${enc(productId)}`)),
    async mergeWishlist(productIds, key) {
      const payload = await http.post(
        '/me/wishlist/merge',
        { productIds },
        { headers: { 'Idempotency-Key': key } },
      );
      return {
        wishlist: normalizeWishlist(payload.data?.wishlist),
        acknowledgements: Array.isArray(payload.data?.wishlist?.acknowledgements)
          ? payload.data.wishlist.acknowledgements
          : [],
      };
    },

    getAddresses: (options) => addresses(http.get('/me/addresses', options)),
    createAddress: (fields) => addresses(http.post('/me/addresses', fields)),
    updateAddress: (id, fields) => addresses(http.patch(`/me/addresses/${enc(id)}`, fields)),
    removeAddress: (id) => addresses(http.delete(`/me/addresses/${enc(id)}`)),

    /** Fresh, non-reserving checkout validation (guest or customer). Never places an order. */
    async quote({ lines, contact, deliveryAddress }) {
      const payload = await http.post('/checkout/quote', {
        version: 1,
        lines: lines.map(lineBody),
        contact,
        deliveryAddress,
        deliveryOptionId: null,
      });
      return normalizeQuote(payload.data?.quote);
    },

    async listOrders({ page = 1, pageSize = 10 } = {}, options) {
      const payload = await http.get(`/me/orders?page=${page}&pageSize=${pageSize}`, options);
      return {
        items: (payload.data?.items ?? []).map(normalizeOrderSummary).filter(Boolean),
        meta: payload.meta ?? null,
      };
    },
    async getOrder(id, options) {
      return normalizeOrderDetail((await http.get(`/me/orders/${enc(id)}`, options)).data?.order);
    },
  };
}

export const commerceApi = createCommerceApi();
