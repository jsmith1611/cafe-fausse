import { useEffect, useRef } from "react";
import "./Lightbox.css";

/**
 * Full-screen image viewer (FR-13).
 *
 * Built on the native <dialog> element, which traps focus and closes on
 * Escape. Adds: arrow-key / button navigation, click-outside-to-close,
 * page scroll lock, and returning focus to the thumbnail that opened it.
 */
export default function Lightbox({ images, index, onClose, onNavigate }) {
  const dialogRef = useRef(null);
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
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [open]);

  if (!open) return null;

  const go = (step) => onNavigate((index + step + images.length) % images.length);

  function handleKeyDown(e) {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
  }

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
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <button type="button" className="lightbox__close" onClick={onClose} aria-label="Close image viewer">
        ×
      </button>

      {images.length > 1 && (
        <>
          <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="Previous image">
            ‹
          </button>
          <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="Next image">
            ›
          </button>
        </>
      )}

      <figure className="lightbox__figure" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <img key={image.src} src={image.src} alt={image.alt} className="lightbox__image" />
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
      </figure>
    </dialog>
  );
}
