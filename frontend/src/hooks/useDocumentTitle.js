import { useEffect } from "react";

/**
 * Sets the browser tab title, e.g. "Menu | Café Fausse".
 *
 * @param {string|null} title Page name; null gives the home page's full title.
 */
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Café Fausse` : "Café Fausse | Fine Dining in Washington, DC";
  }, [title]);
}
