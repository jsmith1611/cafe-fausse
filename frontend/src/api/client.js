/**
 * Thin wrapper around fetch for the Café Fausse API.
 * Always resolves to parsed JSON or throws an Error with a user-friendly message.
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
