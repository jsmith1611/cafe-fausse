/**
 * Reservation rules shown in the UI. These mirror the server's rules in
 * backend/app/services/booking.py; the server remains the source of truth
 * and re-validates every request.
 */
export const MAX_GUESTS = 8; // largest party bookable online (Guests dropdown)
export const MAX_ADVANCE_DAYS = 90; // how far ahead the date picker allows
export const RESTAURANT_TIME_ZONE = "America/New_York"; // "today" is the restaurant's today, not the visitor's

/** Today's date in the restaurant's time zone, as YYYY-MM-DD. */
export function restaurantToday() {
  // en-CA formats dates as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: RESTAURANT_TIME_ZONE }).format(new Date());
}

/** Adds days to a YYYY-MM-DD date string, returning YYYY-MM-DD. */
export function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T12:00:00Z`); // noon UTC avoids DST edge cases
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
