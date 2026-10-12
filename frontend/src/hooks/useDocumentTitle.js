import { useEffect } from "react";

/** Sets the browser tab title, e.g. "Menu | Café Fausse". */
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Café Fausse` : "Café Fausse | Fine Dining in Washington, DC";
  }, [title]);
}
