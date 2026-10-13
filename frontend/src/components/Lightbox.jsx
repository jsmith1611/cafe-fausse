import { useEffect, useRef } from "react";
import "./Lightbox.css";

const SWIPE_MIN_PX = 50; // horizontal distance that counts as a swipe

/**
 * Button icons drawn as SVG on a 24x24 grid, so they sit exactly in the centre
 * of the round buttons (text glyphs like ‹ › × carry uneven font spacing).
 */
const ICON_PATHS = { prev: "M15.5 5L8.5 12l7 7", next: "M8.5 5l7 7-7 7", close: "M6 6l12 12M18 6L6 18" };

/**
 * One of the lightbox's button icons; decorative, so hidden from screen readers
 * (each button has its own aria-label).
 *
 * @param {object} props
 * @param {"prev"|"next"|"close"} props.name Which icon to draw.
 */
function Icon({ name }) {
  return (
    <svg className="lightbox__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

/**
 * Full-screen image viewer (FR-13).
 *
 * Built on the native <dialog> element, which traps focus and closes on
 * Escape. Adds: arrow-key / button / swipe navigation, click-outside-to-close,
 * page scroll lock, and returning focus to the thumbnail that opened it.
 * Layout (Lightbox.css): side arrows on tablets/desktops and phones in
 * landscape; a fixed bottom bar with caption and arrows on phones in portrait.
 *
 * @param {object} props
 * @param {Array<{src: string, alt: string, title: string, credit?: {name: string, url: string}}>} props.images
 *   Photos the viewer can move between (the gallery's current filter).
 * @param {number|null} props.index Position of the photo to show, or null when closed.
 * @param {() => void} props.onClose Called on Escape, the close button, or a click/tap outside the photo.
 * @param {(index: number) => void} props.onNavigate Called with the new position (wraps around at either end).
 */
export default function Lightbox({ images, index, onClose, onNavigate }) {
  const dialogRef = useRef(null);
  const touchStart = useRef(null);
  const lastSwipeAt = useRef(0);
  const lastStep = useRef(0); // +1 next, -1 previous: picks the slide-in direction
  const open = index !== null;
  const image = open ? images[index] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    const opener = document.activeElement;
    dialog.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = "";
      lastStep.current = 0; // next opening fades in rather than sliding
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [open]);

  if (!open) return null;

  const go = (step) => {
    lastStep.current = step;
    onNavigate((index + step + images.length) % images.length);
  };

  function handleKeyDown(e) {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
  }

  // Swipe left for the next photo, right for the previous one (touch screens).
  function handleTouchStart(e) {
    touchStart.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }

  function handleTouchEnd(e) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || images.length < 2) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    // Mostly-horizontal movement only, so vertical drags and pinches don't change photo
    if (Math.abs(dx) >= SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy) * 1.5) {
      lastSwipeAt.current = Date.now();
      go(dx < 0 ? 1 : -1);
    }
  }

  // Ignore the click some browsers fire at the end of a swipe, so it can't close the viewer.
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && Date.now() - lastSwipeAt.current > 400) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={`${image.title}, image ${index + 1} of ${images.length}`}
      onCancel={(e) => {
        e.preventDefault(); // let React state drive closing
        onClose();
      }}
      onKeyDown={handleKeyDown}
      onClick={handleBackdropClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <button type="button" className="lightbox__close" onClick={onClose} aria-label="Close image viewer">
        <Icon name="close" />
      </button>

      <figure className="lightbox__figure" onClick={handleBackdropClick}>
        <img
          key={image.src}
          src={image.src}
          alt={image.alt}
          className={`lightbox__image ${lastStep.current > 0 ? "from-right" : lastStep.current < 0 ? "from-left" : ""}`}
          draggable={false}
        />
        {/* Arrows live in the caption row: beside the caption on phones, at the screen edges on larger screens */}
        <div className="lightbox__controls">
          {images.length > 1 && (
            <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="Previous image">
              <Icon name="prev" />
            </button>
          )}
          <figcaption className="lightbox__caption">
            <span className="lightbox__title">{image.title}</span>
            <span className="lightbox__meta">
              {index + 1} / {images.length}
              {image.credit && (
                <>
                  {" · Photo: "}
                  <a href={image.credit.url} target="_blank" rel="noopener noreferrer">
                    {image.credit.name}
                  </a>
                  {" / Unsplash"}
                </>
              )}
            </span>
          </figcaption>
          {images.length > 1 && (
            <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="Next image">
              <Icon name="next" />
            </button>
          )}
        </div>
      </figure>
    </dialog>
  );
}
