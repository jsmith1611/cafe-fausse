import { Link } from "react-router-dom";
import { NAV_LINKS, RESTAURANT } from "../data/restaurant.js";
import ContactDetails from "./ContactDetails.jsx";
import NewsletterForm from "./NewsletterForm.jsx";
import "./Footer.css";

/** Site footer: contact details, quick links, and the newsletter sign-up on every page. */
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Link to="/" className="footer__logo">
            Café Fausse
          </Link>
          <p className="muted">
            {RESTAURANT.tagline}. Fine dining in the heart of Washington, DC since {RESTAURANT.founded}.
          </p>
        </div>

        <ContactDetails compact />

        <nav aria-label="Footer">
          <h3 className="footer__heading">Explore</h3>
          <ul className="footer__links">
            {NAV_LINKS.map(({ to, label }) => (
              <li key={to}>
                <Link to={to}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__newsletter">
          <h3 className="footer__heading">Join Our Newsletter</h3>
          <p className="muted">Seasonal menus, wine dinners and special events, delivered to your inbox.</p>
          <NewsletterForm />
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container">
          <small className="muted">
            © {new Date().getFullYear()} {RESTAURANT.name}. All rights reserved.
          </small>
        </div>
      </div>
    </footer>
  );
}
