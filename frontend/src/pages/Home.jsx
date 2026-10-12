import { Link } from "react-router-dom";
import ContactDetails from "../components/ContactDetails.jsx";
import { AWARDS, REVIEWS } from "../data/accolades.js";
import { RESTAURANT } from "../data/restaurant.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import "./Home.css";

const EXPLORE = [
  {
    to: "/menu",
    title: "The Menu",
    text: "Seasonal starters, prime cuts and classic Italian desserts.",
    image: "/images/gallery-ribeye-steak.webp",
    alt: "Ribeye steak plated with garlic mashed potatoes",
  },
  {
    to: "/about",
    title: "Our Story",
    text: "Meet Chef Antonio Rossi and restaurateur Maria Lopez.",
    image: "/images/gallery-cafe-interior.webp",
    alt: "The Café Fausse dining room with chandeliers and white tablecloths",
  },
  {
    to: "/gallery",
    title: "Gallery",
    text: "Step inside our dining room, kitchen and special evenings.",
    image: "/images/gallery-special-event.webp",
    alt: "Guests at a candle-lit special event in the dining room",
  },
];

/** Home page (FR-1 to FR-4): name, contact details, hours, and links to every page. */
export default function Home() {
  useDocumentTitle(null);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__content">
          <span className="eyebrow">Est. {RESTAURANT.founded} · Washington, DC</span>
          <h1 id="hero-title" className="hero__title">
            {RESTAURANT.name}
          </h1>
          <p className="hero__tagline">{RESTAURANT.tagline}</p>
          <div className="btn-group hero__actions">
            <Link to="/reservations" className="btn">
              Reserve a Table
            </Link>
            <Link to="/menu" className="btn btn--outline">
              View the Menu
            </Link>
          </div>
        </div>
      </section>

      <section className="section intro" aria-labelledby="intro-title">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Welcome</span>
            <h2 id="intro-title">An unforgettable evening, every evening</h2>
            <hr className="ornament" />
            <p className="muted">
              Café Fausse blends traditional Italian flavors with modern culinary innovation. From locally sourced
              ingredients to a candle-lit dining room, every detail is crafted for an experience that reflects both
              quality and creativity.
            </p>
          </div>

          <ul className="awards-strip" aria-label="Awards">
            {AWARDS.map((award) => (
              <li key={award.title} className="awards-strip__item">
                <span className="awards-strip__year">{award.year}</span>
                <span className="awards-strip__title">{award.title}</span>
                {award.source && <span className="awards-strip__source">{award.source}</span>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="explore-title">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Discover</span>
            <h2 id="explore-title">Explore Café Fausse</h2>
          </div>
          <div className="explore-grid">
            {EXPLORE.map((card) => (
              <Link key={card.to} to={card.to} className="explore-card">
                <img src={card.image} alt={card.alt} loading="lazy" width="600" height="600" />
                <div className="explore-card__body">
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                  <span className="explore-card__more" aria-hidden="true">
                    Discover →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section quote-band" aria-label="Press review">
        <div className="container">
          <figure className="quote">
            <blockquote>“{REVIEWS[0].quote}”</blockquote>
            <figcaption>— {REVIEWS[0].source}</figcaption>
          </figure>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="visit-title">
        <div className="container visit">
          <div>
            <span className="eyebrow">Visit Us</span>
            <h2 id="visit-title">Find your table</h2>
            <p className="muted">
              We look forward to welcoming you. Reserve online in moments, or call us for parties larger than eight.
            </p>
            <ContactDetails />
          </div>
          <div className="visit__cta">
            <h3>Reservations</h3>
            <p className="muted">Choose your evening and time — we&apos;ll have your table ready.</p>
            <Link to="/reservations" className="btn">
              Book Now
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
