/** Client-side checks that mirror the server's rules, for instant feedback. */

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/;
const PHONE_RE = /^[0-9+()\-.\s]{7,20}$/;

/**
 * True if `value` looks like name@domain.tld and is at most 255 characters (FR-15).
 * @param {string} value Trimmed email address.
 */
export function isValidEmail(value) {
  return value.length <= 255 && EMAIL_RE.test(value);
}

/**
 * True for 7-20 characters of digits, spaces and + ( ) - . containing at least 7 digits.
 * @param {string} value Trimmed phone number (the field is optional; only check non-empty values).
 */
export function isValidPhone(value) {
  return PHONE_RE.test(value) && (value.match(/\d/g) || []).length >= 7;
}
