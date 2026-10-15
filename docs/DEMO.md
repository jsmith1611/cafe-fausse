# Demo script

A walkthrough for the recorded presentation (target 6–8 minutes, rubric allows 5–10). It covers every element the rubric requires:

- all five pages and the navigation between them
- the newsletter sign-up
- a working reservation system
- the effect of each action **on the database itself**, shown in pgAdmin's Query Tool rather than an admin page
- a discussion of implementation decisions

## Before you hit record

1. **Start Docker Desktop**, then from the project root:
   ```bash
   docker compose up -d
   ```
2. **Start the back-end** (terminal 1):
   ```bash
   cd backend
   .venv\Scripts\activate
   flask reset-db --yes        # empty tables, IDs start at 1
   flask run
   ```
3. **Start the front-end** (terminal 2):
   ```bash
   cd frontend
   npm run dev
   ```
4. **Open pgAdmin's Query Tool** and keep it visible next to the browser:
   - Switch to the **Query Tool Workspace** (hover the icons in the narrow bar on the far left to find it). It hides the object tree so queries and results get the full width.
   - Connect to server **Café Fausse** (host `localhost`, port **5544**), database **`cafe_fausse`**, user `cafe`, password `cafe`. The tab title should end in `cafe_fausse/cafe@…`.
   - Paste the queries below. During the demo, **highlight one query and press F5** so the Data Output shows only that result.

   *Prefer a terminal?* `docker exec -it cafe-fausse-db psql -U cafe -d cafe_fausse` works too; run `\pset pager off` first.
5. **Pick a demo date**: any Monday–Saturday within the next 90 days. Below it is written as `YYYY-MM-DD`; replace it with your date.
6. **Prepare a nearly full slot** (terminal 4, `backend/` with the venv active), so you can show the "fully booked" path without making 30 bookings by hand:
   ```bash
   flask fill-slot YYYY-MM-DDT20:00 --leave 1
   ```
   This books 29 of the 30 tables at 8:00 PM with "Demo Guest" customers.
7. Open **http://localhost:5173** in the browser and place it beside pgAdmin (Win + ← / Win + →). Set the zoom so both are readable on the recording.
8. Have your **government-issued ID** within reach.

## Queries to paste during the demo

```sql
-- Q1: customers (shows name, email, phone, newsletter flag)
SELECT customer_id, customer_name, email, phone_number, newsletter_signup
FROM customers
WHERE email NOT LIKE 'demo+%'
ORDER BY customer_id;

-- Q2: reservations with the customer's name
SELECT r.reservation_id, c.customer_name, r.time_slot, r.table_number, r.number_of_guests
FROM reservations r JOIN customers c USING (customer_id)
WHERE c.email NOT LIKE 'demo+%'
ORDER BY r.reservation_id;

-- Q3: how full each slot is
SELECT time_slot, COUNT(*) AS tables_booked, 30 - COUNT(*) AS tables_free
FROM reservations
GROUP BY time_slot
ORDER BY time_slot;

-- Q4: integrity constraints on both tables (unique email, one booking per table per slot, ...)
SELECT conrelid::regclass AS table_name,
       conname            AS constraint_name,
       pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE conrelid IN ('customers'::regclass, 'reservations'::regclass)
ORDER BY 1, 2;
```

In `psql`, `\d customers` and `\d reservations` show the same information; those `\d` commands don't work in pgAdmin.

`WHERE email NOT LIKE 'demo+%'` hides the 29 prepared demo guests, so your own rows stand out. Drop it to show everything.

> **Use pgAdmin (or `psql`) for the database part of the video, not the staff page.** The rubric says the effect on the database "must be shown - not via a site admin page". The staff page (`/admin/reservations?key=cafe-admin`) is fine to mention as an extra, but show the rows changing with the queries above.

## Script

### 1. Introduction (≈30 s)

- Camera on. **State your name and hold your government ID up to the camera** so the name and photo are legible.
- One sentence on the project: "A full-stack website for Café Fausse built with React and JSX, Flask, and PostgreSQL."

### 2. Tour of the pages (≈2 min)

Use the navbar to move between pages; it is the same on every page.

- **Home:** restaurant name, tagline, the three awards, the "Explore" cards, the address, phone and hours.
- **Menu:** four categories with descriptions and prices; click a category in the sticky bar to jump to it.
- **About Us:** history, mission, the two founders, the three commitments.
- **Gallery:** click the filters (Interior / Dishes / Events & Behind the Scenes); open a photo and use the arrow keys, then Escape; scroll to the awards and reviews.
- **Responsive design:** open DevTools (F12) → device toolbar (Ctrl+Shift+M) → pick a phone. Show the hamburger menu and the layout reflowing. Close DevTools.

### 3. Newsletter sign-up (≈1 min)

1. In the footer, type `not-an-email` and press **Subscribe**. Point out the validation message; nothing is sent.
2. Enter a real-looking address, e.g. `jordan@example.com`, and press **Subscribe**. Show the thank-you message.
3. **Switch to pgAdmin and run Q1.** A new row appears with `newsletter_signup = t` and no name, because newsletter-only subscribers aren't asked for one.
4. Subscribe with the same email again to show the friendly "already on our list" message, then run Q1 again: still one row, no duplicate.

### 4. Reservation (≈2 min)

1. Go to **Reservations**. Show that the time list is inactive until a date is chosen.
2. Click **Reserve Table** with the form empty to show the validation messages.
3. Pick your demo date. Point out that every slot shows tables remaining, and that **8:00 PM shows "1 table left"**.
4. Choose 8:00 PM, 4 guests, your name, `jordan@example.com` (the newsletter email) and a phone number. Submit.
5. Show the confirmation: date, time, guests, the **randomly assigned table number**, and the confirmation number.
6. **Switch to pgAdmin:**
   - **Q2:** the reservation row with the same table number as on screen.
   - **Q1:** the existing customer row has been updated with your name and phone, still a single row for that email, and `newsletter_signup` is still `t`.
   - **Q3:** the 8:00 PM slot now shows `30` booked, `0` free.
7. **Show the fully-booked error message (FR-9).** Click **Make Another Reservation**, choose the same date, and point out that 8:00 PM is now labelled **"Fully booked"**. Select it anyway, enter a **new** email (e.g. `alex@example.com`) and a name, and submit. The server checks availability and the site shows **"Sorry, 8:00 PM on … is fully booked. Please choose another time."**
8. **Switch to pgAdmin and run Q1:** there is no row for `alex@example.com`, because a booking that fails saves nothing (the whole transaction is rolled back).
9. Change the time to an open slot and submit to show that the same form then books normally.

### 5. Implementation decisions (≈1.5–2 min)

Talking points, picking whichever fit your time:

- **Architecture:** React SPA talking JSON to a Flask REST API. The API is split into routes (HTTP only) and services (business rules), with SQLAlchemy models and an Alembic migration for the schema.
- **Data model:** `customers` keyed by unique email, so one person is one row whether they book, subscribe, or both. `reservations` references the customer. Run **Q4** to show the constraints.
- **Time slots:** 30-minute seatings within opening hours, last seating an hour before closing, bookable up to 90 days ahead in restaurant time. These are a fixed set of times, so "fully booked" is well defined.
- **No double booking, three layers:**
  1. a PostgreSQL advisory lock per slot, so simultaneous bookings for the same slot are processed one at a time
  2. the free-table check and random choice happen inside that lock
  3. a `UNIQUE (time_slot, table_number)` constraint, so the database itself rejects a duplicate

  Mention the load test: 35 simultaneous requests gave exactly 30 bookings on 30 different tables and 5 "fully booked" responses.
- **Transactions:** a booking either fully succeeds or leaves no trace.
- **Validation in two places:** in the browser for instant feedback, and on the server because the browser can't be trusted.
- **Styling:** plain CSS with Flexbox and Grid, shared design tokens for a consistent theme, a mobile-first navigation pattern.
- **Testing:** 39 automated back-end tests, plus browser testing in Chrome, Edge and Firefox at phone, tablet and desktop sizes.
- **AI tooling:** summarise what is in `ai-tooling.md`.

### 6. Close (≈15 s)

Thank the viewer and mention that the README explains how to run the project locally.

## After recording

```bash
flask reset-db --yes
```
