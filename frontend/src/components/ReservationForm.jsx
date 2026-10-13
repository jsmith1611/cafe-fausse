import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../api/client.js";
import { MAX_ADVANCE_DAYS, MAX_GUESTS, addDays, restaurantToday } from "../data/reservations.js";
import { isValidEmail, isValidPhone } from "../utils/validation.js";
import "./ReservationForm.css";

const EMPTY_FORM = { date: "", timeSlot: "", guests: "2", name: "", email: "", phone: "", newsletter: false };

/** Returns an object of field -> error message for anything invalid. */
function validate(form) {
  const errors = {};
  if (!form.date) errors.date = "Please choose a date.";
  if (!form.timeSlot) errors.timeSlot = "Please choose a time.";
  if (!form.name.trim()) errors.name = "Please enter the name for the reservation.";
  if (!form.email.trim()) errors.email = "Please enter your email address.";
  else if (!isValidEmail(form.email.trim())) errors.email = "Please enter a valid email address, like name@example.com.";
  if (form.phone.trim() && !isValidPhone(form.phone.trim()))
    errors.phone = "Please enter a valid phone number, or leave it blank.";
  return errors;
}

/**
 * Reservation form (FR-6 to FR-9).
 *
 * 1. Choosing a date loads that day's time slots and remaining tables from
 *    GET /api/availability, so each time is labelled with tables left or
 *    "Fully booked" (FR-7).
 * 2. Submitting posts to /api/reservations, which re-validates, assigns a
 *    random free table, and returns a confirmation (FR-8).
 * 3. Fully booked times stay selectable on purpose: the server is the one that
 *    checks availability, and submitting a full slot shows its "fully booked,
 *    please choose another time" message (FR-9). The list then refreshes.
 *
 * @param {object} props
 * @param {(confirmation: object) => void} props.onConfirmed Called after a successful booking with the
 *   API's confirmation (reservation_id, table_number, time_label, date_label, guests, name, email, newsletter).
 */
export default function ReservationForm({ onConfirmed }) {
  const today = restaurantToday();
  const maxDate = addDays(today, MAX_ADVANCE_DAYS);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [availability, setAvailability] = useState({ status: "idle", slots: [], message: "" });
  const [reloadKey, setReloadKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const formRef = useRef(null);
  const alertRef = useRef(null);

  // Load time slots whenever the date changes (or after a booking conflict).
  useEffect(() => {
    if (!form.date) {
      setAvailability({ status: "idle", slots: [], message: "" });
      return;
    }
    const controller = new AbortController();
    setAvailability((a) => ({ ...a, status: "loading", message: "" }));
    apiRequest(`/availability?date=${form.date}`, { signal: controller.signal })
      .then((data) => setAvailability({ status: "ready", slots: data.slots, message: "" }))
      .catch((err) => {
        if (err.name === "AbortError") return;
        setAvailability({ status: "error", slots: [], message: err.message });
      });
    return () => controller.abort();
  }, [form.date, reloadKey]);

  // If the chosen time disappears from the list after a refresh (e.g. it has passed), clear it.
  useEffect(() => {
    if (availability.status !== "ready" || !form.timeSlot) return;
    if (!availability.slots.some((s) => s.time_slot === form.timeSlot)) setForm((f) => ({ ...f, timeSlot: "" }));
  }, [availability, form.timeSlot]);

  // Move focus to a server error once React has rendered it, so it's read out and in view.
  useEffect(() => {
    if (serverError) alertRef.current?.focus();
  }, [serverError]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value, ...(field === "date" ? { timeSlot: "" } : {}) }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
    setServerError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      // Move focus to the first invalid field so keyboard and screen-reader users land on it.
      // (Looked up by id: aria-invalid isn't rendered yet at this point.)
      const first = Object.keys(found)
        .map((field) => formRef.current.querySelector(`#res-${field}`))
        .find((el) => el && !el.disabled);
      first?.focus();
      return;
    }

    setSubmitting(true);
    setServerError("");
    try {
      const confirmation = await apiRequest("/reservations", {
        method: "POST",
        body: JSON.stringify({
          time_slot: form.timeSlot,
          guests: Number(form.guests),
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          newsletter: form.newsletter,
        }),
      });
      setForm(EMPTY_FORM);
      onConfirmed(confirmation);
    } catch (err) {
      setServerError(err.message);
      setReloadKey((k) => k + 1); // refresh availability so a newly full slot shows as booked
    } finally {
      setSubmitting(false);
    }
  }

  const fieldProps = (field) => ({
    id: `res-${field}`,
    name: field,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `res-${field}-error` : undefined,
  });

  const fieldError = (field) =>
    errors[field] && (
      <span id={`res-${field}-error`} className="field-error">
        {errors[field]}
      </span>
    );

  const openSlots = availability.slots.filter((s) => s.available).length;

  return (
    <form ref={formRef} className="reservation-form" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div ref={alertRef} className="alert alert--error" role="alert" tabIndex={-1}>
          {serverError}
        </div>
      )}

      <fieldset className="reservation-form__group">
        <legend>When</legend>
        <div className="reservation-form__row">
          <div className="form-field">
            <label htmlFor="res-date">Date</label>
            <input
              {...fieldProps("date")}
              className="input"
              type="date"
              min={today}
              max={maxDate}
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
              required
            />
            {fieldError("date")}
          </div>

          <div className="form-field">
            <label htmlFor="res-timeSlot">Time</label>
            <select
              {...fieldProps("timeSlot")}
              className="input"
              value={form.timeSlot}
              onChange={(e) => update("timeSlot", e.target.value)}
              disabled={availability.status !== "ready" || availability.slots.length === 0}
              required
            >
              <option value="">
                {availability.status === "idle" && "Choose a date first"}
                {availability.status === "loading" && "Checking availability…"}
                {availability.status === "error" && "Unavailable"}
                {availability.status === "ready" && (availability.slots.length ? "Select a time" : "No times available")}
              </option>
              {availability.slots.map((slot) => (
                <option key={slot.time_slot} value={slot.time_slot}>
                  {slot.label} —{" "}
                  {slot.available
                    ? `${slot.tables_available} ${slot.tables_available === 1 ? "table" : "tables"} left`
                    : "Fully booked"}
                </option>
              ))}
            </select>
            {fieldError("timeSlot")}
            {availability.status === "error" && <span className="field-error">{availability.message}</span>}
            {availability.status === "ready" && openSlots === 0 && (
              <span className="field-hint">
                {availability.slots.length
                  ? "Every time on this date is fully booked. Please choose another date."
                  : "There are no more seatings today. Please choose another date."}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="res-guests">Guests</label>
            <select {...fieldProps("guests")} className="input" value={form.guests} onChange={(e) => update("guests", e.target.value)}>
              {Array.from({ length: MAX_GUESTS }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "guest" : "guests"}
                </option>
              ))}
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset className="reservation-form__group">
        <legend>Your details</legend>
        <div className="form-field">
          <label htmlFor="res-name">Name</label>
          <input
            {...fieldProps("name")}
            className="input"
            type="text"
            autoComplete="name"
            maxLength={100}
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
          />
          {fieldError("name")}
        </div>

        <div className="reservation-form__row reservation-form__row--2">
          <div className="form-field">
            <label htmlFor="res-email">Email</label>
            <input
              {...fieldProps("email")}
              className="input"
              type="email"
              autoComplete="email"
              maxLength={255}
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              required
            />
            {fieldError("email")}
          </div>

          <div className="form-field">
            <label htmlFor="res-phone">
              Phone <span className="optional">(optional)</span>
            </label>
            <input
              {...fieldProps("phone")}
              className="input"
              type="tel"
              autoComplete="tel"
              maxLength={20}
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
            />
            {fieldError("phone")}
          </div>
        </div>

        <label className="checkbox">
          <input type="checkbox" checked={form.newsletter} onChange={(e) => update("newsletter", e.target.checked)} />
          <span>Also sign me up for the Café Fausse newsletter</span>
        </label>
      </fieldset>

      <button type="submit" className="btn reservation-form__submit" disabled={submitting}>
        {submitting ? "Booking your table…" : "Reserve Table"}
      </button>
    </form>
  );
}
