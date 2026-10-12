import { useMemo, useState } from "react";
import Lightbox from "../components/Lightbox.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { AWARDS, REVIEWS } from "../data/accolades.js";
import { GALLERY_CATEGORIES, GALLERY_IMAGES } from "../data/gallery.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import "./Gallery.css";

/** Gallery page (FR-12 to FR-14): filterable photo grid with lightbox, awards and reviews. */
export default function Gallery() {
  useDocumentTitle("Gallery");
  const [filter, setFilter] = useState("all");
  const [openIndex, setOpenIndex] = useState(null);

  const images = useMemo(
    () => (filter === "all" ? GALLERY_IMAGES : GALLERY_IMAGES.filter((img) => img.category === filter)),
    [filter]
  );

  return (
    <>
      <PageHeader
        eyebrow="Gallery"
        title="Moments at Café Fausse"
        subtitle="Our dining room, our kitchen, and the evenings that make them special."
        image="/images/gallery-special-event.webp"
      />

      <section className="section" aria-labelledby="photos-title">
        <div className="container">
          <h2 id="photos-title" className="visually-hidden">
            Photos
          </h2>

          <div className="gallery-filters" role="group" aria-label="Filter photos">
            {GALLERY_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className="gallery-filter"
                aria-pressed={filter === c.id}
                onClick={() => setFilter(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>

          <ul className="gallery-grid">
            {images.map((img, i) => (
              <li key={img.src}>
                <button type="button" className="gallery-item" onClick={() => setOpenIndex(i)}>
                  <img src={img.src} alt={img.alt} loading="lazy" width={img.width} height={img.height} />
                  <span className="gallery-item__caption">
                    <span>{img.title}</span>
                    <span className="gallery-item__hint" aria-hidden="true">
                      View
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="awards-title">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Recognition</span>
            <h2 id="awards-title">Awards</h2>
          </div>
          <ul className="awards">
            {AWARDS.map((a) => (
              <li key={a.title} className="award">
                <span className="award__laurel" aria-hidden="true">
                  ✦
                </span>
                <span className="award__title">{a.title}</span>
                <span className="award__meta">{a.source ? `${a.source}, ${a.year}` : a.year}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="reviews-title">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Press</span>
            <h2 id="reviews-title">What people are saying</h2>
          </div>
          <div className="reviews">
            {REVIEWS.map((r) => (
              <figure key={r.source} className="review">
                <blockquote>“{r.quote}”</blockquote>
                <figcaption>— {r.source}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <Lightbox images={images} index={openIndex} onClose={() => setOpenIndex(null)} onNavigate={setOpenIndex} />
    </>
  );
}
