import "./PageHeader.css";

/**
 * Title banner used at the top of every inner page, optionally over a photo.
 *
 * @param {object} props
 * @param {string} props.title Page heading (rendered as the page's <h1>).
 * @param {string} [props.eyebrow] Small gold label above the title.
 * @param {string} [props.subtitle] One-line introduction under the title.
 * @param {string} [props.image] Background photo URL, darkened so the text stays readable.
 */
export default function PageHeader({ eyebrow, title, subtitle, image }) {
  return (
    <header className="page-header" style={image ? { "--page-header-image": `url(${image})` } : undefined}>
      <div className="container page-header__content">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
    </header>
  );
}
