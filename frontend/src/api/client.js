/**
 * Thin wrapper around fetch for the Café Fausse API.
 * Always resolves to parsed JSON or throws an Error with a user-friendly message.
 *
 * @param {string} path API path after /api, e.g. "/availability?date=2026-10-20".
 * @param {RequestInit} [options] Passed to fetch (method, body, signal, ...).
 * @returns {Promise<object>} The parsed JSON response.
 * @throws {Error} With the server's "error" message for a failed request, a connection
 *   message if the server can't be reached, or the original AbortError if cancelled.
 */
export async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err; // request cancelled on purpose; callers ignore it
    throw new Error("We couldn't reach the server. Please check your connection and try again.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}
