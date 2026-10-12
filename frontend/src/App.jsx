import { useEffect, useState } from "react";
import { apiRequest } from "./api/client.js";

// Phase 1 placeholder: confirms the front-end can reach the Flask API.
// Replaced by the router and real pages in phase 4.
export default function App() {
  const [status, setStatus] = useState("checking…");

  useEffect(() => {
    apiRequest("/health")
      .then((data) => setStatus(`API ${data.status}, database ${data.database}`))
      .catch((err) => setStatus(err.message));
  }, []);

  return (
    <main style={{ padding: "2rem" }}>
      <h1>Café Fausse</h1>
      <p>Backend status: {status}</p>
    </main>
  );
}
