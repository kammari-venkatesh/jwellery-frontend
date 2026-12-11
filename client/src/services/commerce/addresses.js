import { ADDRESS_FIELDS, CONTACT_FIELDS, COUNTRY, normalizeMobile } from '../checkout/index.js';

/**
 * Saved-address helpers shared by Account → Addresses and checkout. Values live in component
 * memory only; nothing here touches Web Storage.
 */
export const SAVED_ADDRESS_FIELDS = [
  ...CONTACT_FIELDS.filter((field) => field.name !== 'email'),
  ...ADDRESS_FIELDS,
].map((field) =>
  field.name === 'line1' || field.name === 'line2' ? { ...field, wide: true } : field,
);
export const MAX_ADDRESSES = 20;

/** Form values → Phase 17 address body (identity of the request, never stored in the browser). */
export function addressBody(values) {
  return {
    fullName: values.fullName.trim(),
    mobile: normalizeMobile(values.mobile),
    line1: values.line1.trim(),
    line2: values.line2.trim() || null,
    city: values.city.trim(),
    state: values.state,
    pinCode: values.pinCode.trim(),
    country: values.country,
  };
}

export function toFormValues(address) {
  return {
    fullName: address.fullName,
    mobile: normalizeMobile(address.mobile),
    line1: address.line1,
    line2: address.line2 ?? '',
    city: address.city,
    state: address.state,
    pinCode: address.pinCode,
    country: address.country || COUNTRY.code,
  };
}
