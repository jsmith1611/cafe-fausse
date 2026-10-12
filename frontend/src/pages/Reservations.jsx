import { useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import ReservationConfirmation from "../components/ReservationConfirmation.jsx";
import ReservationForm from "../components/ReservationForm.jsx";
import { MAX_ADVANCE_DAYS, MAX_GUESTS } from "../data/reservations.js";
import { RESTAURANT } from "../data/restaurant.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import "./Reservations.css";

/** Reservations page (FR-6 to FR-9): booking form, then a confirmation with the assigned table. */
export default function Reservations() {
  useDocumentTitle("Reservations");
  const [confirmation, setConfirmation] = useState(null);

  return (
    <>
      <PageHeader
        eyebrow="Reservations"
        title="Reserve Your Table"
        subtitle="Choose your evening and we'll take care of the rest."
        image="/images/gallery-cafe-interior.webp"
      />

      <section className="section">
        <div className="container reservations">
          <div className="reservations__card">
            {confirmation ? (
              <ReservationConfirmation reservation={confirmation} onBookAnother={() => setConfirmation(null)} />
            ) : (
              <ReservationForm onConfirmed={setConfirmation} />
            )}
          </div>

          <aside className="reservations__info" aria-label="Reservation information">
            <div>
              <h2 className="reservations__info-title">Hours</h2>
              <dl className="reservations__hours">
                {RESTAURANT.hours.map(({ days, time }) => (
                  <div key={days}>
                    <dt>{days}</dt>
                    <dd>{time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h2 className="reservations__info-title">Good to know</h2>
              <ul className="reservations__notes">
                <li>Seatings every 30 minutes, with the last seating one hour before closing.</li>
                <li>Book up to {MAX_ADVANCE_DAYS} days in advance.</li>
                <li>
                  Online reservations are for parties of 1 to {MAX_GUESTS}. For larger groups or private events,
                  please call us.
                </li>
              </ul>
            </div>
            <div>
              <h2 className="reservations__info-title">Questions?</h2>
              <a className="reservations__phone" href={RESTAURANT.phoneHref}>
                {RESTAURANT.phone}
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
