import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { NAV_LINKS } from "../data/restaurant.js";
import "./Navbar.css";

/** Sticky site navigation (FR-4). Collapses into a toggle menu on small screens. */
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const solid = scrolled || open || pathname !== "/";

  return (
    <header className={`navbar ${solid ? "navbar--solid" : ""}`}>
      <nav className="navbar__inner container" aria-label="Main">
        <Link to="/" className="navbar__brand">
          Café Fausse
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="visually-hidden">{open ? "Close menu" : "Open menu"}</span>
          <span className={`navbar__burger ${open ? "is-open" : ""}`} aria-hidden="true" />
        </button>

        <ul id="primary-nav" className={`navbar__links ${open ? "is-open" : ""}`}>
          {NAV_LINKS.filter((l) => l.to !== "/reservations").map(({ to, label }) => (
            <li key={to}>
              <NavLink to={to} end={to === "/"} className="navbar__link">
                {label}
              </NavLink>
            </li>
          ))}
          <li>
            <NavLink to="/reservations" className="btn navbar__cta">
              Reserve a Table
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}
