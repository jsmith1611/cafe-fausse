import { useEffect, useRef } from "react";
import "./Lightbox.css";

/**
 * Full-screen image viewer (FR-13).
 *
 * Built on the native <dialog> element, which traps focus and closes on
 * Escape. Adds: arrow-key / button / swipe navigation, click-outside-to-close,
 * page scroll lock, and returning focus to the thumbnail that opened it.
 */
const SWIPE_MIN_PX = 50; // horizontal distance that counts as a swipe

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
        ×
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
              ‹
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
              ›
            </button>
          )}
        </div>
      </figure>
    </dialog>
  );
}
