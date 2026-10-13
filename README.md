# Café Fausse

A full-stack website for **Café Fausse**, a fictional fine-dining restaurant in Washington, DC. Visitors can browse the menu, read about the restaurant, explore a photo gallery, subscribe to the newsletter, and **reserve a table** through a reservation system that checks live availability and assigns one of 30 tables at random.

**Stack:** React 19 + JSX (Vite) · Flask 3 · PostgreSQL 16 · CSS Flexbox/Grid (no CSS framework)

![Home page](docs/screenshots/home.webp)

| Reservation confirmed | Gallery lightbox | Mobile navigation |
| --- | --- | --- |
| ![Reservation confirmation](docs/screenshots/reservation-confirmed.webp) | ![Gallery lightbox](docs/screenshots/gallery-lightbox.webp) | ![Mobile menu](docs/screenshots/mobile-menu.webp) |

---

## Contents

1. [Features](#features)
2. [Running it locally](#running-it-locally)
3. [Architecture](#architecture)
4. [Database design](#database-design)
5. [Reservation logic](#reservation-logic)
6. [API reference](#api-reference)
7. [Front-end design](#front-end-design)
8. [Testing](#testing)
9. [Requirements traceability](#requirements-traceability)
10. [Assumptions and decisions](#assumptions-and-decisions)
11. [Image credits](#image-credits)

Related documents: [ai-tooling.md](ai-tooling.md) (how AI tools were used) · [staging.md](staging.md) (hosting) · [docs/DEMO.md](docs/DEMO.md) (demo script with database queries)

---

## Features

| Page | What it does |
| --- | --- |
| **Home** | Restaurant name, tagline, awards, links to every page, address, phone and opening hours |
| **Menu** | All 11 dishes and drinks in four categories with descriptions and prices; sticky category links |
| **Reservations** | Pick a date → see each 30-minute slot with tables remaining → book → confirmation with assigned table number |
| **About Us** | History, mission, founder biographies, commitments (unforgettable dining, excellent food, local sourcing) |
| **Gallery** | 12 photos filterable by Interior / Dishes / Events & Behind the Scenes, full-screen lightbox, awards and reviews |
| **Every page** | Responsive navigation (hamburger menu on phones) and a footer with contact details and the **newsletter sign-up** |

---

## Running it locally

### Prerequisites

- **Docker Desktop** (runs PostgreSQL), or an existing PostgreSQL 14+ server ([see below](#using-your-own-postgresql-instead-of-docker))
- **Python 3.11+**
- **Node.js 20+**

### 1. Start the database

From the project root:

```bash
docker compose up -d
```

This starts PostgreSQL 16 in a container named `cafe-fausse-db` on **host port 5544** (chosen so it won't clash with a PostgreSQL already installed on port 5432). On first start it creates two databases: `cafe_fausse` (the app) and `cafe_fausse_test` (used by the automated tests). Login is `cafe` / `cafe`.

### 2. Set up and start the back-end

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
copy .env.example .env

# macOS / Linux
source .venv/bin/activate
cp .env.example .env

pip install -r requirements.txt
flask db upgrade        # creates the customers and reservations tables
flask run               # API on http://localhost:5000
```

`backend/.env` holds `DATABASE_URL`; the default matches `docker-compose.yml`.

### 3. Start the front-end

In a second terminal:

```bash
cd frontend
npm install
npm run dev             # site on http://localhost:5173
```

Open **http://localhost:5173**. The Vite dev server forwards every `/api/...` request to Flask, so the browser only ever talks to one address.

### Alternative: run everything from Flask (single server)

Build the front-end once and Flask will serve it alongside the API:

```bash
cd frontend && npm run build
cd ../backend && flask run
```

Open **http://localhost:5000**. Refreshing any page (e.g. `/gallery`) works because Flask returns `index.html` for client-side routes.

### Using your own PostgreSQL instead of Docker

Create the databases and point the app at them:

```sql
CREATE USER cafe WITH PASSWORD 'cafe';
CREATE DATABASE cafe_fausse OWNER cafe;
CREATE DATABASE cafe_fausse_test OWNER cafe;   -- only needed for the tests
```

Then set `DATABASE_URL` in `backend/.env`, e.g. `postgresql+psycopg://cafe:cafe@localhost:5432/cafe_fausse`, and set `TEST_DATABASE_URL` the same way if you run the tests.

### Viewing the database

```bash
docker exec -it cafe-fausse-db psql -U cafe -d cafe_fausse
```

```sql
SELECT * FROM customers ORDER BY customer_id;
SELECT * FROM reservations ORDER BY reservation_id;
```

[docs/DEMO.md](docs/DEMO.md) has a full set of queries, including tables-remaining per slot.

### Staff reservations page

A read-only page for restaurant staff lists reservations grouped by date. It shows tables booked and free for each time slot, plus each guest's contact details and newsletter status:

```
http://localhost:5173/admin/reservations?key=cafe-admin     (dev server)
http://localhost:5000/admin/reservations?key=cafe-admin     (Flask directly)
```

| Add to the URL | Shows |
| --- | --- |
| *(nothing)* | Upcoming reservations, today onwards |
| `&date=2026-10-20` | One date |
| `&all=1` | Everything, including past dates |

The key comes from `ADMIN_KEY` in `backend/.env`; a wrong or missing key returns 401, and an empty `ADMIN_KEY` disables the page. It is a simple shared key suited to a local school project, not a full login system, so change it if the app is ever exposed beyond your own machine.

### Helper commands

Run from `backend/` with the virtual environment active:

| Command | Purpose |
| --- | --- |
| `flask reset-db` | Delete all customers and reservations and restart IDs at 1 (asks for confirmation) |
| `flask fill-slot 2026-10-20T19:00` | Book every free table in a slot with demo guests, to show the "fully booked" path |
| `flask fill-slot 2026-10-20T19:00 --leave 1` | Leave exactly one table free |
| `flask clear-demo` | Remove only the demo guests created by `fill-slot` |

---

## Architecture

```
 Browser (React SPA)                     Flask API                           PostgreSQL
 ┌────────────────────────┐   JSON    ┌───────────────────────────┐   SQL   ┌──────────────────┐
 │ pages/  Home, Menu,    │ ───────▶ │ routes/   HTTP endpoints   │ ──────▶ │ customers         │
 │         Reservations,  │  /api/*   │ services/ booking rules,   │         │ reservations      │
 │         About, Gallery │ ◀─────── │           validation,      │ ◀────── │                   │
 │ components/ shared UI  │           │           newsletter       │         │                   │
 │ data/   menu, gallery  │           │ models.py SQLAlchemy       │         │                   │
 └────────────────────────┘           └───────────────────────────┘         └──────────────────┘
```

```
cafe-fausse/
├── docker-compose.yml          PostgreSQL 16 for local development
├── backend/
│   ├── app/
│   │   ├── __init__.py         app factory, JSON error handlers
│   │   ├── config.py           settings from environment variables
│   │   ├── models.py           Customer and Reservation tables
│   │   ├── routes/             health, reservations, newsletter, admin endpoints
│   │   ├── templates/admin/    server-rendered staff reservations page
│   │   ├── services/           booking.py (availability + table assignment),
│   │   │                       customers.py (upsert), newsletter.py, validation.py
│   │   ├── frontend.py         serves the built React app (single-server mode)
│   │   └── cli.py              reset-db, fill-slot, clear-demo
│   ├── migrations/             Alembic migration that creates the schema
│   └── tests/                  pytest suite (39 tests)
└── frontend/
    ├── public/images/          optimised WebP photography
    └── src/
        ├── pages/              one component (+ CSS file) per page
        ├── components/         Navbar, Footer, NewsletterForm, ReservationForm, Lightbox, ...
        ├── data/               menu, gallery, awards, restaurant details (single source of truth)
        ├── api/client.js       fetch wrapper with friendly error messages
        └── styles/global.css   design tokens and shared styles
```

**Layering:** routes only parse HTTP and return JSON; all business rules live in `services/`, which makes them easy to test and to explain. Content (menu items, gallery photos, opening hours) lives in `frontend/src/data/`, so updating the menu means editing one file, not page markup.

---

## Database design

Two tables, matching the fields required by the SRS (FR-17) plus a few practical additions:

**`customers`**

| Column | Type | Notes |
| --- | --- | --- |
| `customer_id` | serial, PK | Customer ID |
| `customer_name` | varchar(100) | Customer Name. Nullable because a newsletter-only subscriber may not give a name |
| `email` | varchar(255), **UNIQUE** | Customer Email. Stored lower-case; one row per person |
| `phone_number` | varchar(30) | Phone Number (optional) |
| `newsletter_signup` | boolean, default false | Newsletter Signup |
| `created_at` | timestamptz | |

**`reservations`**

| Column | Type | Notes |
| --- | --- | --- |
| `reservation_id` | serial, PK | Reservation ID |
| `customer_id` | int, FK → customers | Customer ID |
| `time_slot` | timestamp | Time Slot (date and time, restaurant local time) |
| `table_number` | smallint, CHECK 1–30 | Table Number |
| `number_of_guests` | smallint, CHECK 1–8 | Number of guests from the form |
| `created_at` | timestamptz | |
| | **UNIQUE (time_slot, table_number)** | A table can never be booked twice for the same slot |

Customers are shared between the newsletter and reservations: the same email always maps to the same row, so someone who books and subscribes is stored once. The schema is created by an Alembic migration (`flask db upgrade`), so it is versioned alongside the code.

---

## Reservation logic

All rules live in [`backend/app/services/booking.py`](backend/app/services/booking.py).

**Time slots.** Seatings are every 30 minutes from opening until one hour before closing:

- Monday–Saturday (open 5–11 PM): 5:00 PM to 10:00 PM, 11 slots
- Sunday (open 5–9 PM): 5:00 PM to 8:00 PM, 7 slots

A slot is valid only if it falls on one of those times, is in the future (restaurant time, America/New_York), and is within 90 days.

**Booking a table** (`POST /api/reservations`):

1. Validate the input: name, email format, optional phone, 1–8 guests, and the slot rules above.
2. Within one database transaction, take a **per-slot PostgreSQL advisory lock** (`pg_advisory_xact_lock`), so two people booking the same slot are processed one at a time.
3. Insert or update the customer by email (`INSERT … ON CONFLICT`).
4. Refuse if that customer already holds a reservation in the slot.
5. Find the tables already taken in the slot; if all 30 are taken, return **409** "…is fully booked. Please choose another time."
6. Otherwise pick a **random free table** (`random.choice`), insert the reservation, and commit.

**Preventing double booking (NFR-5)** uses three layers: the advisory lock (no race), the free-table check inside the lock (no over-booking), and the `UNIQUE (time_slot, table_number)` constraint (a database-level guarantee; if it ever fires, the booking is retried). In testing, 35 simultaneous requests for one slot produced exactly 30 bookings on 30 distinct tables and 5 "fully booked" responses.

**All-or-nothing.** If a booking fails, for example because the slot is full, the whole transaction is rolled back, so no customer row is left behind for a reservation that never happened.

**Availability up front, decision on the server.** `GET /api/availability?date=` returns every slot with tables remaining, and the form labels each time with it ("7:30 PM — 12 tables left" or "7:00 PM — Fully booked"). Fully booked times can still be selected on purpose: the server, not the browser, decides whether a booking succeeds. Submitting a full slot returns the 409 and the form shows "Sorry, 7:00 PM on … is fully booked. Please choose another time." (FR-9). The same message appears if someone else takes the last table while a customer is filling in the form, and the time list then refreshes.

---

## API reference

All responses are JSON. Errors always have the form `{"error": "message suitable for display"}`.

### `GET /api/health`

`200 {"status": "ok", "database": "ok"}`, or `503` if the database is unreachable.

### `GET /api/availability?date=YYYY-MM-DD`

```json
{
  "date": "2026-10-20",
  "date_label": "Tuesday, October 20, 2026",
  "slots": [
    { "time_slot": "2026-10-20T17:00", "label": "5:00 PM", "tables_available": 30, "available": true }
  ]
}
```

`400` for an invalid, past, or too-distant date. Past slots on today's date are omitted.

### `POST /api/reservations`

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "phone": "(202) 555-0101",
  "guests": 2,
  "time_slot": "2026-10-20T19:00",
  "newsletter": false
}
```

`phone` and `newsletter` are optional. Responses:

- `201` with `reservation_id`, `customer_id`, `table_number`, `time_label`, `date_label`, `guests`, …
- `400` invalid input
- `409` slot fully booked, or this customer already has a booking in the slot

### `POST /api/newsletter`

`{"email": "fan@example.com", "name": "optional"}`

- `201` subscribed
- `200` already subscribed
- `400` invalid email

---

## Front-end design

- **Visual identity (FR-3, NFR-4).** A warm "candle-lit" palette (espresso backgrounds, cream text, gold accents) drawn from the restaurant photography, with Playfair Display for headings and Inter for body text. All colours, fonts and spacing are CSS custom properties in [`global.css`](frontend/src/styles/global.css), so every page stays consistent.
- **Layout (SRS 2.4).** Plain CSS with **Flexbox and Grid** only: Grid for page sections, menu categories, the gallery, the footer and the form rows; Flexbox for navigation, buttons and cards. No CSS framework.
- **Responsive (NFR-8).** Media-query breakpoints between 420 and 1024 px, set per component. The navigation collapses to a hamburger menu below 900 px (and scrolls if a phone in landscape is too short for it), grids reflow to one or two columns, and form fields stack. The gallery lightbox has three layouts: a fixed bottom bar for caption and arrows on phones in portrait, a compact side-arrow layout on phones in landscape, and side arrows on tablets and desktops. Checked on 8 phones and tablets (360–1024 px wide) in both portrait and landscape, and at 1440 px desktop.
- **Forms.** Both forms validate in the browser for instant feedback (inline messages, focus moved to the first problem), and the server re-validates everything. Server messages, such as "fully booked", are shown to the user as-is.
- **Lightbox (FR-13).** Built on the native `<dialog>` element: keyboard arrows and on-screen buttons to move between photos, Escape / click-outside / close button to exit, page scroll locked while open, and focus returned to the thumbnail afterwards.
- **Failure handling (NFR-6).** Network errors show a friendly message, API errors are always readable JSON, and a React error boundary replaces any unexpected crash with a "Something went wrong" page rather than a blank screen.
- **Accessibility.** Semantic landmarks, a skip-to-content link, labelled form controls with `aria-invalid` / `aria-describedby`, visible focus styles, descriptive `alt` text, and `prefers-reduced-motion` support.
- **Performance (NFR-1).** Photos are WebP, resized to at most 1600 px and compressed (total image weight was cut from about 3.6 MB to 1.2 MB). Below-the-fold images load lazily.

---

## Testing

### Back-end unit and integration tests

```bash
cd backend
python -m pytest
```

39 tests run against the separate `cafe_fausse_test` database, with the clock fixed so date rules are deterministic. They cover:

- slot rules (opening hours, Sunday hours, 30-minute boundaries, past dates, the 90-day window)
- successful bookings and random table assignment
- filling all 30 tables and getting the "fully booked" response, with nothing partially saved
- duplicate bookings, returning customers, and optional phone numbers
- input validation
- the newsletter: valid and invalid emails, repeat sign-ups, and the reservation opt-in
- JSON error responses
- single-server static file serving
- the staff page: key check, date and upcoming/all filters, per-slot counts, HTML escaping

### Browser testing

The site was exercised end to end with automated browser scripts (Puppeteer) in **Chrome, Edge and Firefox**, at desktop (1440 px) and phone (390 px, device-emulated) sizes. The scripts:

- navigate every page and check for console errors and horizontal overflow
- scan every page at common phone widths (320, 360, 393 and 430 px) for content cut off inside its container or running past the screen edge
- audit 8 devices in **portrait and landscape**:
  - phones: small Android, iPhone SE, iPhone 16, Galaxy S20 Ultra
  - tablets: iPad Mini, Galaxy Tab S7, iPad Air, iPad Pro 12.9"
  - checks: clipped content on every page, hero visible without scrolling, every mobile-menu link reachable, reservation form fits, lightbox photo/caption/arrows on screen and not overlapping
- book the last free table and confirm the database row matches the confirmation
- verify the slot then shows as fully booked
- simulate a slot filling between selection and submission
- exercise every lightbox control

**Safari** was not available on the Windows development machine. The site uses only standard features Safari supports (`<dialog>` since Safari 15.4, CSS Grid and `aspect-ratio`, `<input type="date">`).

### Performance

On an emulated 25 Mbps connection with an empty cache:

- every page fully loads in **0.4–1.5 s**, against the 3 s target (NFR-1)
- a newsletter submission takes **under 0.1 s**, against the 2 s target (NFR-2)

---

## Requirements traceability

| Req. | Requirement | Where it is met |
| --- | --- | --- |
| FR-1 | Restaurant name displayed prominently | Home hero, navbar, footer ([Home.jsx](frontend/src/pages/Home.jsx)) |
| FR-2 | Address, phone, hours | [restaurant.js](frontend/src/data/restaurant.js), shown on Home, Footer and Reservations |
| FR-3 | High-quality images, consistent theme | WebP photography, design tokens in [global.css](frontend/src/styles/global.css) |
| FR-4 | Links to Menu, Reservations, About, Gallery | [Navbar.jsx](frontend/src/components/Navbar.jsx), Home "Explore" cards, Footer |
| FR-5 | Menu by category with exact items and prices | [menu.js](frontend/src/data/menu.js), [Menu.jsx](frontend/src/pages/Menu.jsx) |
| FR-6 | Form: time slot, guests, name, email, optional phone | [ReservationForm.jsx](frontend/src/components/ReservationForm.jsx) |
| FR-7 | Validate slot is valid and available | `validate_slot`, `get_availability` and the free-table check in [booking.py](backend/app/services/booking.py); full slots labelled "Fully booked" in the UI |
| FR-8 | Assign a random table (of 30) when available | `_book_once` in [booking.py](backend/app/services/booking.py) |
| FR-9 | Success message / fully-booked error | [ReservationConfirmation.jsx](frontend/src/components/ReservationConfirmation.jsx); 409 message in the form |
| FR-10 | History of Café Fausse | [About.jsx](frontend/src/pages/About.jsx) (SRS text verbatim) |
| FR-11 | Founder bios, commitments | [About.jsx](frontend/src/pages/About.jsx) |
| FR-12 | Interior, dishes, events / behind-the-scenes images | [gallery.js](frontend/src/data/gallery.js), [Gallery.jsx](frontend/src/pages/Gallery.jsx) |
| FR-13 | Lightbox | [Lightbox.jsx](frontend/src/components/Lightbox.jsx) |
| FR-14 | Awards and reviews | [accolades.js](frontend/src/data/accolades.js), on the Gallery and Home pages |
| FR-15 | Newsletter form with email validation | [NewsletterForm.jsx](frontend/src/components/NewsletterForm.jsx) (client) and [validation.py](backend/app/services/validation.py) (server) |
| FR-16 | Store sign-ups in the database | [newsletter.py](backend/app/services/newsletter.py) → `customers.newsletter_signup` |
| FR-17 | Customers and Reservations tables | [models.py](backend/app/models.py), [migration](backend/migrations/versions/) |
| FR-18 | Insert customer, check availability, assign random table, return confirmation/error | [booking.py](backend/app/services/booking.py), [customers.py](backend/app/services/customers.py) |
| NFR-1 | Page load under 3 s | 0.4–1.5 s measured ([Testing](#testing)) |
| NFR-2 | Form processing under 2 s | under 0.1 s measured |
| NFR-3/4 | Intuitive, on-brand design | Consistent navigation, theme and page structure ([Front-end design](#front-end-design)) |
| NFR-5 | No double or over-booking | Advisory lock, free-table check and unique constraint ([Reservation logic](#reservation-logic)) |
| NFR-6 | User-friendly failure handling | JSON errors, friendly messages, error boundary |
| NFR-7 | Major browsers | Tested in Chrome, Edge and Firefox |
| NFR-8 | Responsive | Flexbox/Grid with breakpoints, tested at 390–1440 px |
| NFR-9 | Modular, documented code | Layered back-end, component-per-file front-end, docstrings, this README |

---

## Assumptions and decisions

The SRS leaves some details open; these are the choices made, all easy to change in [`booking.py`](backend/app/services/booking.py):

- **30-minute slots, last seating one hour before closing.** This gives a fixed set of times, so "fully booked" has a clear meaning.
- **Each slot is independent.** A table booked at 7:00 does not block 7:30; meal duration is not modelled.
- **One table per reservation, 1–8 guests.** Larger parties are asked to call, as most restaurants do.
- **Bookings open 90 days ahead** and use restaurant time (America/New_York), regardless of the visitor's own time zone.
- **No emails are sent.** The confirmation is shown on screen, and the newsletter list is stored for future marketing (FR-16).
- **A minimal staff page, not a full admin system.** The SRS lists administrators as users (section 2.3) but gives them no functional requirements, so staff get a read-only reservations page protected by a shared key. Content such as the menu is edited in `frontend/src/data/`.
- **Founder portraits** are shown as monograms rather than stock photos, so no real person is presented as a fictional founder.

---

## Image credits

- `home-cafe-fausse`, `gallery-cafe-interior`, `gallery-ribeye-steak` and `gallery-special-event` were supplied with the project brief.
- The following are from [Unsplash](https://unsplash.com), free to use under the [Unsplash License](https://unsplash.com/license):

| Image | Photographer |
| --- | --- |
| Bruschetta | [Mike van den Bos](https://unsplash.com/photos/F4qVqfkG2Aw) |
| Vegetable risotto | [Corryn Burtenshaw](https://unsplash.com/photos/MT_aSIwT-wU) |
| Tiramisu | [Jay Gajjar](https://unsplash.com/photos/lGIXXpeERSM) |
| Red wine | [Lefteris kallergis](https://unsplash.com/photos/etWlaoFnTl4) |
| Wine service | [Theme Photos](https://unsplash.com/photos/mR_lv_G7XCY) |
| Chef plating | [Louis Hansel](https://unsplash.com/photos/v3OlBE6-fhU) |
| Finishing sauce | [Urban Gyllström](https://unsplash.com/photos/MaWMfm-HCqQ) |
| Kitchen flame | [Johnathan Macedo](https://unsplash.com/photos/4NQEvxW2_4w) |

Credits also appear in the gallery lightbox captions.
