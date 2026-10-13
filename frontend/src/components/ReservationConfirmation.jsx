import { useEffect, useRef } from "react";
import { RESTAURANT } from "../data/restaurant.js";
import "./ReservationConfirmation.css";

/**
 * Success message shown after a booking (FR-9), including the assigned table (FR-8).
 * Focus moves to the heading so screen-reader users hear the result.
 *
 * @param {object} props
 * @param {object} props.reservation Confirmation returned by POST /api/reservations.
 * @param {() => void} props.onBookAnother Called by the "Make Another Reservation" button.
 */
export default function ReservationConfirmation({ reservation, onBookAnother }) {
  const headingRef = useRef(null);

  // Announce the result by moving focus to the heading.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const details = [
    ["Date", reservation.date_label],
    ["Time", reservation.time_label],
    ["Guests", reservation.guests],
    ["Table", `No. ${reservation.table_number}`],
    ["Name", reservation.name],
    ["Confirmation", `#${String(reservation.reservation_id).padStart(5, "0")}`],
  ];

  return (
    <div className="confirmation" role="status">
      <div className="confirmation__icon" aria-hidden="true">
        ✓
      </div>
      <h2 ref={headingRef} tabIndex={-1}>
        Your table is reserved
      </h2>
      <p className="muted">
        Thank you, {reservation.name.split(" ")[0]}. We look forward to welcoming you to {RESTAURANT.name}.
      </p>

      <dl className="confirmation__details">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <p className="confirmation__note muted">
        Your reservation is held under <strong>{reservation.email}</strong>
        {reservation.newsletter && ", and you're now subscribed to our newsletter"}. Need to make a change? Call us at{" "}
        <a href={RESTAURANT.phoneHref}>{RESTAURANT.phone}</a>.
      </p>

      <button type="button" className="btn btn--outline" onClick={onBookAnother}>
        Make Another Reservation
      </button>
    </div>
  );
}
