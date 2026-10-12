import PageHeader from "../components/PageHeader.jsx";
import useDocumentTitle from "../hooks/useDocumentTitle.js";

/** Temporary placeholder so navigation works end to end while pages are built. */
export default function ComingSoon({ title }) {
  useDocumentTitle(title);
  return (
    <>
      <PageHeader title={title} subtitle="This page is being prepared." />
      <section className="section" />
    </>
  );
}
