import "./PageHeader.css";

/** Title banner used at the top of every inner page, optionally over a photo. */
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
