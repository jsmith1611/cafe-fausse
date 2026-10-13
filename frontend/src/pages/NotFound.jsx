import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader.jsx";
import useDocumentTitle from "../hooks/useDocumentTitle.js";

/** Shown for any URL that doesn't match a page (the "*" route in App.jsx), with a link home. */
export default function NotFound() {
  useDocumentTitle("Page Not Found");
  return (
    <>
      <PageHeader eyebrow="404" title="Page not found" subtitle="The page you're looking for isn't on our menu." />
      <section className="section">
        <div className="container btn-group" style={{ justifyContent: "center" }}>
          <Link to="/" className="btn">
            Back to Home
          </Link>
        </div>
      </section>
    </>
  );
}
