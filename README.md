# Event Ticket Booking System

[![CI](https://github.com/charu1110/event-ticket-booking/actions/workflows/ci.yml/badge.svg)](https://github.com/charu1110/event-ticket-booking/actions/workflows/ci.yml)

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

It only adds what is missing (and refreshes each demo event's photo), so running it again is safe. Demo logins (normal users):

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

Pages: log in / register, events (featured event, search, category chips, photo cards), booking from each card,
My bookings (ticket stubs with cancel), and an Admin page (create, edit, delete events, with an image URL and live preview) for admins only.

Events can have an optional `imageUrl`: a full http(s) URL or a path on the site such as `/events/monsoon-beats.webp`.
Without one, the card shows a block in the category colour.

## Deployment

Backend on Render, frontend on Vercel, data in MongoDB Atlas. Both deploy automatically from `main`, but only
after CI passes. Step-by-step guide: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

> **Cold start:** the backend runs on Render's free plan, which sleeps after about 15 minutes without traffic.
> The first request after that takes 30 to 60 seconds while it wakes up; then it is fast again.

## Manual test checklist (frontend)

The frontend has no automated tests (see [docs/DECISIONS.md](docs/DECISIONS.md)). The business rules
are covered by the backend tests. Before a release, check these by hand:

**Auth**
- [ ] Register a new account → you are logged in and see your name in the navbar.
- [ ] Register again with the same email → "Email is already registered".
- [ ] Log in with a wrong password → "Invalid email or password".
- [ ] Refresh the page → you stay logged in. Log out → back to the login page.

**Events and search**
- [ ] The events page shows only upcoming events, soonest first.
- [ ] Search by part of a name or venue (e.g. "arena") → only matching events.
- [ ] Pick a category chip → the list is filtered; search + category together also work.
- [ ] The featured event at the top shows a photo, a countdown ("in 12 days") and Book now.
- [ ] An event without an image shows a block in its category colour.

**Booking**
- [ ] Logged out → each card shows "Log in to book".
- [ ] Book 2 tickets → "Ticket booked" toast with a link to My Bookings; seats left go down by 2.
- [ ] Under 25% of seats left → "Selling fast" ribbon. Book all remaining seats → "Sold out".

**My bookings**
- [ ] My bookings lists your bookings, newest first, with event, tickets and total.
- [ ] Cancel a booking → the ticket gets a CANCELLED stamp; the event's seats go back up.
- [ ] A cancelled booking has no Cancel button.

**Admin** (log in with the seeded admin)
- [ ] A normal user who opens `/admin` is sent back to the events page; the Admin link is hidden.
- [ ] Create an event → it appears in the table.
- [ ] Create one with an existing event code → "Event code already exists".
- [ ] Edit an event (e.g. seats) → the table shows the new value.
- [ ] Type an image URL → the preview updates; `ftp://...` → "Image URL must be an http(s) URL or a path starting with /"; empty → no image.
- [ ] Delete an event that has confirmed bookings → "Cannot delete an event that has confirmed bookings".
- [ ] Delete an event with no bookings → it disappears from the table.

## Photo credits

The demo event photos in `frontend/public/events/` were resized and cropped to 1200×900 and saved as WebP.
They are illustrations, not photos of the actual venues.

| File | Photo | Source and licence |
|---|---|---|
| `monsoon-beats.webp` | "Energetic Concert Crowd with Raised Hands" by Caleb Oquendo | [Pexels](https://www.pexels.com/photo/energetic-concert-crowd-with-raised-hands-30433580/), Pexels License |
| `indie-nights.webp` | "A Band Performing on the Stage" by Big Bag Films | [Pexels](https://www.pexels.com/photo/a-band-performing-on-the-stage-8512201/), Pexels License |
| `devcon-india.webp` | "Speaker Presenting at Conference with Audience" by Matheus Bertelli | [Pexels](https://www.pexels.com/photo/speaker-presenting-at-conference-with-audience-34774320/), Pexels License |
| `ai-builders-summit.webp` | "People with Laptops at Lecture in Technical School" by ThisIsEngineering | [Pexels](https://www.pexels.com/photo/people-with-laptops-at-lecture-in-technical-school-19895774/), Pexels License |
| `t20-final.webp` | "Night Cricket Match at Narendra Modi Stadium" by Shlok | [Pexels](https://www.pexels.com/photo/night-cricket-match-at-narendra-modi-stadium-36230651/), Pexels License |
| `kabaddi-masters.webp` | "Kabaddi Game play" by Avinashsatamraju | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kabaddi_Game_play(2273574).jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); this resized version is shared under the same licence |
| `last-train-to-shimla.webp` | "People at Theater" by Monica Silvestre | [Pexels](https://www.pexels.com/photo/people-at-theater-713149/), Pexels License |
| `saturday-standup.webp` | "Dimly Lit Theater Stage with Red Curtains" by Martin de Arriba | [Pexels](https://www.pexels.com/photo/dimly-lit-theater-stage-with-red-curtains-29858812/), Pexels License |

Fonts: Anton, Archivo and IBM Plex Mono (SIL Open Font License), installed through Fontsource.

## Project structure

- `backend/` – Express API (`src/`) and tests (`tests/unit`, `tests/api`)
- `frontend/` – React app (`src/pages`, `src/components`, `src/api.js` for all API calls)
- `docs/` – notes and documentation, including [DECISIONS.md](docs/DECISIONS.md)
- `prompts/` – AI prompts used while pairing
