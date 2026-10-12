import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Scrolls to the top of the page on navigation, like a traditional multi-page site. */
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}
