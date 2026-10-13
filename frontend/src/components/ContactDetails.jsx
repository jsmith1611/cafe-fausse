import { RESTAURANT, mapsUrl } from "../data/restaurant.js";
import "./ContactDetails.css";

/**
 * Address, phone and opening hours (FR-2). Reused on the home page and in the footer.
 * Content comes from data/restaurant.js.
 *
 * @param {object} props
 * @param {boolean} [props.compact=false] Stack the three blocks in one column (footer) instead of a responsive grid.
 */
export default function ContactDetails({ compact = false }) {
  return (
    <div className={`contact ${compact ? "contact--compact" : ""}`}>
      <div className="contact__block">
        <h3 className="contact__title">Location</h3>
        <address>
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
            {RESTAURANT.address.street}
            <br />
            {RESTAURANT.address.city}
          </a>
        </address>
      </div>

      <div className="contact__block">
        <h3 className="contact__title">Reservations</h3>
        <a href={RESTAURANT.phoneHref}>{RESTAURANT.phone}</a>
      </div>

      <div className="contact__block">
        <h3 className="contact__title">Hours</h3>
        <dl className="contact__hours">
          {RESTAURANT.hours.map(({ days, time }) => (
            <div key={days}>
              <dt>{days}</dt>
              <dd>{time}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
