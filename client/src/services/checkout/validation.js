/**
 * Local, synchronous form validation for checkout and account forms. Format checks only: no
 * address verification, serviceability or account lookups (those need the Phase 15/17 APIs).
 * Validators return an error message or '' (valid).
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE = /^[6-9]\d{9}$/;
const PIN_CODE = /^[1-9]\d{5}$/;

/**
 * Approved password policy (owner decision, Phase 15 backend `validation/auth.js`): new passwords
 * are 15–128 Unicode code points, spaces and paste allowed, no composition rules, never trimmed,
 * normalised or truncated. Counting is by code point (`[...value].length`), not UTF-16 units, so
 * an emoji or other astral character counts once, exactly as the backend counts it. Input must be
 * well-formed Unicode (no lone surrogates) and at most 256 UTF-16 units, matching the backend.
 */
export const PASSWORD_MIN_LENGTH = 15;
export const PASSWORD_MAX_LENGTH = 128;
const PASSWORD_MAX_UNITS = 256;

export function passwordCodePoints(value) {
  return [...String(value ?? '')].length;
}

function isWellFormed(text) {
  if (typeof text.isWellFormed === 'function') return text.isWellFormed();
  return !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(text);
}

function passwordInputProblem(text) {
  if (!isWellFormed(text)) return 'Your password contains characters that cannot be used.';
  if (text.length > PASSWORD_MAX_UNITS || passwordCodePoints(text) > PASSWORD_MAX_LENGTH) {
    return `Use ${PASSWORD_MAX_LENGTH} characters or fewer for your password.`;
  }
  return '';
}

/** Digits of an Indian mobile number without spaces, dashes, a leading 0 or +91/91. */
export function normalizeMobile(value) {
  const digits = String(value ?? '').replace(/[\s()-]/g, '');
  const withoutCountry = digits.replace(/^(\+91|0091|91(?=\d{10}$)|0(?=\d{10}$))/, '');
  return withoutCountry;
}

export const validators = {
  required: (label) => (value) => (String(value ?? '').trim() ? '' : `Enter your ${label}.`),
  maxLength: (label, max) => (value) =>
    String(value ?? '').length > max ? `${label} must be ${max} characters or fewer.` : '',
  email: (value) =>
    EMAIL.test(String(value ?? '').trim()) ? '' : 'Enter an email address like name@example.com.',
  mobile: (value) =>
    INDIAN_MOBILE.test(normalizeMobile(value))
      ? ''
      : 'Enter a 10-digit Indian mobile number, for example 98765 43210.',
  pinCode: (value) =>
    PIN_CODE.test(String(value ?? '').trim()) ? '' : 'Enter a 6-digit PIN code.',
  choice: (label, allowed) => (value) => (allowed.includes(value) ? '' : `Select your ${label}.`),
  /** Registration and reset: 15–128 code points. */
  newPassword: (value) => {
    const text = String(value ?? '');
    if (!text) return 'Enter a password.';
    const problem = passwordInputProblem(text);
    if (problem) return problem;
    if (passwordCodePoints(text) < PASSWORD_MIN_LENGTH)
      return `Use at least ${PASSWORD_MIN_LENGTH} characters for your password.`;
    return '';
  },
  /** Sign-in and verification: any existing password of 1–128 code points (no minimum). */
  currentPassword: (value) => {
    const text = String(value ?? '');
    if (!text) return 'Enter your password.';
    return passwordInputProblem(text);
  },
};

/**
 * Runs a schema `{ field: [validator, …] }` over `values`; returns `{ field: message }` for the
 * first failing validator of each field, in schema order.
 */
export function validateValues(values, schema) {
  const errors = {};
  for (const [name, rules] of Object.entries(schema)) {
    for (const rule of rules) {
      const message = rule(values[name], values);
      if (message) {
        errors[name] = message;
        break;
      }
    }
  }
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
