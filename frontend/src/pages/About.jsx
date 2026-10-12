import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader.jsx";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import "./About.css";

const FOUNDERS = [
  {
    initials: "AR",
    name: "Antonio Rossi",
    role: "Co-Founder & Executive Chef",
    bio: [
      "Born in Bologna and raised in his grandmother's kitchen, Chef Antonio Rossi learned early that great cooking begins with patience and the finest ingredients. He trained in Florence and Milan before refining his craft in acclaimed kitchens across Europe and New York.",
      "At Café Fausse, Antonio honors the recipes of his childhood while reimagining them with modern technique. His menus change with the seasons and are built around what local farmers bring to the kitchen door each week.",
    ],
  },
  {
    initials: "ML",
    name: "Maria Lopez",
    role: "Co-Founder & Restaurateur",
    bio: [
      "Maria Lopez has spent more than two decades in hospitality, guiding some of Washington's most celebrated dining rooms. She believes that an exceptional meal is defined as much by how guests feel as by what is on the plate.",
      "Maria oversees every detail of the guest experience at Café Fausse, from the warmth of the welcome to the wine list, and leads the team whose service has helped earn the restaurant its national recognition.",
    ],
  },
];

const COMMITMENTS = [
  {
    title: "Unforgettable Dining",
    text: "Every evening is designed to be memorable, from a gracious welcome to the final espresso. Our team anticipates every need so you can simply enjoy the moment.",
  },
  {
    title: "Excellent Food",
    text: "Our kitchen pairs time-honored Italian technique with creative, modern presentation. Every dish is prepared to order with uncompromising care and quality.",
  },
  {
    title: "Locally Sourced Ingredients",
    text: "We partner with farms, fisheries and artisan producers across the Chesapeake region, so our menu celebrates the freshest seasonal ingredients available.",
  },
];

const MILESTONES = [
  { year: "2010", text: "Chef Antonio Rossi and Maria Lopez open Café Fausse in Washington, DC." },
  { year: "2022", text: "Honored with the Culinary Excellence Award." },
  { year: "2023", text: "Named Restaurant of the Year and Best Fine Dining Experience by Foodie Magazine." },
];

/** About Us page (FR-10, FR-11): history, mission, founder biographies and commitments. */
export default function About() {
  useDocumentTitle("About Us");

  return (
    <>
      <PageHeader
        eyebrow="Since 2010"
        title="About Café Fausse"
        subtitle="Where traditional Italian flavors meet modern culinary innovation."
        image="/images/gallery-cafe-interior.webp"
      />

      <section className="section" aria-labelledby="story-title">
        <div className="container story">
          <div className="story__text">
            <span className="eyebrow">Our Story</span>
            <h2 id="story-title">A passion for flavor and hospitality</h2>
            <p className="story__lead">
              Founded in 2010 by Chef Antonio Rossi and restaurateur Maria Lopez, Café Fausse blends traditional
              Italian flavors with modern culinary innovation. Our mission is to provide an unforgettable dining
              experience that reflects both quality and creativity.
            </p>
            <p className="muted">
              What began as a shared dream between a chef and a restaurateur has grown into one of Washington&apos;s
              most celebrated dining destinations. More than a decade later, our purpose is unchanged: to bring
              people together around exceptional food, thoughtful service and a room that feels like a celebration.
            </p>
            <ol className="timeline" aria-label="Milestones">
              {MILESTONES.map((m) => (
                <li key={m.year}>
                  <span className="timeline__year">{m.year}</span>
                  <span>{m.text}</span>
                </li>
              ))}
            </ol>
          </div>
          <figure className="story__image">
            <img
              src="/images/bts-chef-plating.webp"
              alt="A chef carefully plating a dish beneath copper kitchen lamps"
              loading="lazy"
              width="1200"
              height="1847"
            />
          </figure>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="mission-title">
        <div className="container mission">
          <span className="eyebrow" id="mission-title">
            Our Mission
          </span>
          <blockquote>
            To provide an unforgettable dining experience that reflects both quality and creativity.
          </blockquote>
        </div>
      </section>

      <section className="section" aria-labelledby="founders-title">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">The Founders</span>
            <h2 id="founders-title">Meet the people behind Café Fausse</h2>
          </div>
          <div className="founders">
            {FOUNDERS.map((f) => (
              <article key={f.name} className="founder">
                <div className="founder__monogram" aria-hidden="true">
                  {f.initials}
                </div>
                <h3>{f.name}</h3>
                <p className="founder__role">{f.role}</p>
                {f.bio.map((paragraph) => (
                  <p key={paragraph.slice(0, 20)} className="muted">
                    {paragraph}
                  </p>
                ))}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="commitments-title">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">What We Believe</span>
            <h2 id="commitments-title">Our commitments</h2>
          </div>
          <div className="commitments">
            {COMMITMENTS.map((c, i) => (
              <article key={c.title} className="commitment">
                <span className="commitment__number">{String(i + 1).padStart(2, "0")}</span>
                <h3>{c.title}</h3>
                <p className="muted">{c.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section about-cta">
        <div className="container">
          <h2>Experience it for yourself</h2>
          <div className="btn-group" style={{ justifyContent: "center" }}>
            <Link to="/reservations" className="btn">
              Reserve a Table
            </Link>
            <Link to="/menu" className="btn btn--outline">
              View the Menu
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
