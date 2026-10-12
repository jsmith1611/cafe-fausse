import { useState } from "react";
import { apiRequest } from "../api/client.js";
import { isValidEmail } from "../utils/validation.js";
import "./NewsletterForm.css";

/**
 * Newsletter sign-up (FR-15, FR-16). Validates the email in the browser,
 * then stores it via POST /api/newsletter.
 */
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setStatus("error");
      setMessage("Please enter a valid email address, like name@example.com.");
      return;
    }

    setStatus("submitting");
    try {
      const data = await apiRequest("/newsletter", {
        method: "POST",
        body: JSON.stringify({ email: trimmed }),
      });
      setStatus("success");
      setMessage(data.message);
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err.message);
    }
  }

  const invalid = status === "error";

  return (
    <form className="newsletter" onSubmit={handleSubmit} noValidate>
      <label htmlFor="newsletter-email" className="visually-hidden">
        Email address
      </label>
      <div className="newsletter__row">
        <input
          id="newsletter-email"
          className="input"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          aria-invalid={invalid}
          aria-describedby="newsletter-status"
          required
        />
        <button type="submit" className="btn" disabled={status === "submitting"}>
          {status === "submitting" ? "Joining…" : "Subscribe"}
        </button>
      </div>
      <p
        id="newsletter-status"
        className={`newsletter__status ${invalid ? "field-error" : ""} ${status === "success" ? "is-success" : ""}`}
        role="status"
        aria-live="polite"
      >
        {status === "success" || invalid ? message : ""}
      </p>
    </form>
  );
}
