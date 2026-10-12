import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader.jsx";
import { MENU, formatPrice } from "../data/menu.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import "./Menu.css";

/** Menu page (FR-5): items grouped by category with descriptions and prices. */
export default function Menu() {
  useDocumentTitle("Menu");

  return (
    <>
      <PageHeader
        eyebrow="À la carte"
        title="Our Menu"
        subtitle="Traditional Italian recipes, reimagined with the season's finest local ingredients."
        image="/images/gallery-ribeye-steak.webp"
      />

      <nav className="menu-nav" aria-label="Menu categories">
        <ul className="container menu-nav__list">
          {MENU.map((category) => (
            <li key={category.id}>
              <a href={`#${category.id}`}>{category.title}</a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container menu">
        {MENU.map((category, index) => (
          <section
            key={category.id}
            id={category.id}
            className={`menu-category ${index % 2 ? "menu-category--reverse" : ""}`}
            aria-labelledby={`${category.id}-title`}
          >
            <div className="menu-category__image">
              <img src={category.image.src} alt={category.image.alt} loading="lazy" />
            </div>

            <div className="menu-category__body">
              <span className="eyebrow">{String(index + 1).padStart(2, "0")}</span>
              <h2 id={`${category.id}-title`}>{category.title}</h2>
              <ul className="menu-items">
                {category.items.map((item) => (
                  <li key={item.name} className="menu-item">
                    <div className="menu-item__header">
                      <h3 className="menu-item__name">{item.name}</h3>
                      <span className="menu-item__leader" aria-hidden="true" />
                      <span className="menu-item__price">{formatPrice(item.price)}</span>
                    </div>
                    <p className="menu-item__description">{item.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      <section className="section section--alt menu-cta">
        <div className="container">
          <h2>Ready to dine with us?</h2>
          <p className="muted">Reserve your table online in under a minute.</p>
          <Link to="/reservations" className="btn">
            Reserve a Table
          </Link>
        </div>
      </section>
    </>
  );
}
