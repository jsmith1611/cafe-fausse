import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Scrolls to the top of the page on navigation, like a traditional multi-page site. */
export default function ScrollToTop() {
  const { pathname } = useLocation();
  // Braces matter: an effect may only return a cleanup function, and some
  // browsers' scrollTo() returns a value, which React would try to call.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
