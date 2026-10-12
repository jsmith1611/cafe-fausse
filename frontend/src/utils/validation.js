/** Client-side checks that mirror the server's rules, for instant feedback. */

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/;
const PHONE_RE = /^[0-9+()\-.\s]{7,20}$/;

export function isValidEmail(value) {
  return value.length <= 255 && EMAIL_RE.test(value);
}

export function isValidPhone(value) {
  return PHONE_RE.test(value) && (value.match(/\d/g) || []).length >= 7;
}
