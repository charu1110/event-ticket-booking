# Event Ticket Booking System

[![Backend tests](https://github.com/charu1110/event-ticket-booking/actions/workflows/backend-tests.yml/badge.svg)](https://github.com/charu1110/event-ticket-booking/actions/workflows/backend-tests.yml)

Incubyte TDD kata: a ticket booking app with an Express + MongoDB backend and a React frontend.

## Backend

Requirements: Node.js 20+ and a MongoDB connection string (MongoDB Atlas) for running the real app.

```bash
cd backend
npm install
cp .env.example .env   # then fill in your own values
npm run seed           # create the admin account from ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev            # start with auto-reload on http://localhost:5000
npm test               # run tests (uses an in-memory MongoDB, no .env needed)
```

There is no public way to become an admin: `npm run seed` is the only way. Running it again is safe.

### Demo data

```bash
npm run seed:demo      # 8 upcoming events, 2 demo users and a few bookings
```

It only adds what is missing, so running it again changes nothing. Demo logins (normal users):

| Name | Email | Password |
|---|---|---|
| Priya Sharma | priya@example.com | demo-pass-123 |
| Rahul Verma | rahul@example.com | demo-pass-123 |

These passwords are public on purpose. Don't reuse them for real accounts. The admin login is the one you set in `.env` for `npm run seed`.

## Frontend

React (Vite) + Tailwind CSS + React Router. Start the backend first, then:

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

In development Vite forwards `/api` calls to the backend on port 5000, so no CORS setup is needed.

Pages: log in / register, events with search and category filter, booking from each event card,
My bookings (with cancel), and an Admin page (create, edit, delete events) for admins only.

## Manual test checklist (frontend)

The frontend has no automated tests (see [docs/DECISIONS.md](docs/DECISIONS.md)). The business rules
are covered by the backend tests. Before a release, check these by hand:

**Auth**
- [ ] Register a new account → you are logged in and see "Hi, <name>".
- [ ] Register again with the same email → "Email is already registered".
- [ ] Log in with a wrong password → "Invalid email or password".
- [ ] Refresh the page → you stay logged in. Log out → back to the login page.

**Events and search**
- [ ] The events page shows only upcoming events, soonest first.
- [ ] Search by part of a name or venue (e.g. "arena") → only matching events.
- [ ] Pick a category → the list is filtered; search + category together also work.

**Booking**
- [ ] Logged out → each card says "Log in to book tickets".
- [ ] Book 2 tickets → success message with the total; seats left go down by 2.
- [ ] Book all remaining seats → the card shows "Sold out" and the form disappears.

**My bookings**
- [ ] My bookings lists your bookings, newest first, with event, tickets and total.
- [ ] Cancel a booking → status becomes "cancelled"; the event's seats go back up.
- [ ] A cancelled booking has no Cancel button.

**Admin** (log in with the seeded admin)
- [ ] A normal user who opens `/admin` is sent back to the events page; the Admin link is hidden.
- [ ] Create an event → it appears in the table.
- [ ] Create one with an existing event code → "Event code already exists".
- [ ] Edit an event (e.g. seats) → the table shows the new value.
- [ ] Delete an event that has confirmed bookings → "Cannot delete an event that has confirmed bookings".
- [ ] Delete an event with no bookings → it disappears from the table.

## Project structure

- `backend/` – Express API (`src/`) and tests (`tests/unit`, `tests/api`)
- `frontend/` – React app (`src/pages`, `src/components`, `src/api.js` for all API calls)
- `docs/` – notes and documentation, including [DECISIONS.md](docs/DECISIONS.md)
- `prompts/` – AI prompts used while pairing
