# TicketBooth: Event Ticket Booking

Book seats for concerts, conferences, sports and theatre, with a backend that never oversells a show.
Built test-first for the Incubyte TDD kata: Express + MongoDB API, React + Tailwind frontend.

[![CI](https://github.com/charu1110/event-ticket-booking/actions/workflows/ci.yml/badge.svg)](https://github.com/charu1110/event-ticket-booking/actions/workflows/ci.yml)

**Live demo:** **[event-ticket-booking-beta.vercel.app](https://event-ticket-booking-beta.vercel.app)**
(log in as `priya@example.com` / `demo-pass-123`; API on Render: [health check](https://ticketbooth-api.onrender.com/api/health))

> **Cold start:** the API runs on Render's free plan and sleeps after about 15 minutes without traffic.
> The first request can then take 30 to 60 seconds (you see loading cards) while it wakes up; after that it is fast.

| Events: featured show | Events: photo cards and filters |
|---|---|
| ![Events page with the featured event](docs/images/events-featured.jpg) | ![Event cards with Selling fast ribbon](docs/images/events-grid.jpg) |
| **My bookings: ticket stubs** | **Admin: event form with live image preview** |
| ![My bookings as ticket stubs with a CANCELLED stamp](docs/images/my-bookings.jpg) | ![Admin event form with image preview](docs/images/admin-form.jpg) |

<p align="center"><img src="docs/images/events-phone.jpg" alt="Events page on a phone" width="260"></p>

## Features

**For visitors and users**
- Browse upcoming events, soonest first; past events are hidden.
- Search by name, venue or city, and filter by category (concert, conference, sports, theatre).
- A featured event at the top with a countdown, and a "Selling fast" ribbon when under 25% of seats are left.
- Register and log in (JWT); passwords are hashed with bcrypt.
- Book 1 or more tickets; the price is fixed at booking time.
- My bookings: printed-ticket view with booking code, cancel before the event starts (seats go back on sale).

**For admins** (created only with `npm run seed`, never through the API)
- Create, edit and delete events, with an optional image URL and a live preview.
- Event codes are unique; events with confirmed bookings can't be deleted.

**Under the hood**
- Seats are taken in one atomic database step, so two people can't buy the last seat twice.
- Consistent errors everywhere: `{ "error": { "code": "...", "message": "..." } }`.
- Security: helmet headers, login rate limit (10 tries / 15 min), CORS allowlist, 10 KB body limit.
- CI on every push and pull request; production deploys only after CI passes.

## Tech stack

| Part | Tools |
|---|---|
| Backend | Node.js 24, Express 5, MongoDB + Mongoose 9, JWT (jsonwebtoken), bcryptjs, express-validator, helmet, express-rate-limit, cors |
| Tests | Jest 30, Supertest, mongodb-memory-server (a real MongoDB in memory, no setup needed) |
| Frontend | React 19, Vite, Tailwind CSS 4, React Router 7 |
| CI / CD | GitHub Actions, Render (API), Vercel (frontend), MongoDB Atlas, Docker Compose for local runs |

## Run it locally

Requirements: Node.js 20 or newer, and a MongoDB connection string (for example a free MongoDB Atlas cluster).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env     # then fill in MONGO_URI, JWT_SECRET and the ADMIN_* values
npm run seed             # creates the admin account from ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD
npm run seed:demo        # optional: 8 demo events with photos, 2 demo users, a few bookings
npm run dev              # API on http://localhost:5000

# 2. Frontend (second terminal)
cd frontend
npm install
npm run dev              # app on http://localhost:5173
```

In development Vite forwards `/api` calls to the backend, so no CORS setup is needed locally.
Both seed commands are safe to run again.

### Or run everything with Docker

One command starts MongoDB, the API and the frontend (Docker Desktop or Docker Engine with Compose v2):

```bash
cp .env.example .env                                 # set JWT_SECRET (any long random string)
docker compose up --build                            # app on http://localhost:8080, API on http://localhost:5000
docker compose exec backend npm run seed:demo        # optional: demo events, users and bookings
docker compose exec backend npm run seed             # optional: admin from ADMIN_* in .env
```

The frontend's nginx forwards `/api` to the backend, so the browser talks to one origin. Data is kept in a
Docker volume; `docker compose down -v` removes it. CI starts this stack on every push as a smoke test.

### Demo logins

| Role | Email | Password |
|---|---|---|
| User | priya@example.com | demo-pass-123 |
| User | rahul@example.com | demo-pass-123 |
| Admin | the `ADMIN_EMAIL` you set in `backend/.env` | your `ADMIN_PASSWORD` |

The demo passwords are public on purpose; don't reuse them anywhere.

## API

Base path `/api`. Auth: send `Authorization: Bearer <token>` from `POST /api/auth/login`.
Try every request in VS Code with [`api.http`](api.http) (REST Client extension).

| Method | Path | Auth | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | none | 200 `{ status: "ok" }` | |
| POST | `/api/auth/register` | none | 201 `{ user }` | 400 validation, 409 email taken |
| POST | `/api/auth/login` | none | 200 `{ token, user }` | 400 validation, 401 wrong email or password, 429 too many tries |
| GET | `/api/events?q=&category=&from=&to=` | none | 200 `{ events }` (upcoming, with `ticketsSold`) | 400 bad filter |
| GET | `/api/events/:id` | none | 200 `{ event }` | 404 |
| POST | `/api/events` | admin | 201 `{ event }` | 400, 401, 403, 409 code taken |
| PUT | `/api/events/:id` | admin | 200 `{ event }` | 400, 401, 403, 404, 409 code taken |
| DELETE | `/api/events/:id` | admin | 204 | 401, 403, 404, 409 has confirmed bookings |
| POST | `/api/bookings` | user | 201 `{ booking }` | 400 bad tickets/id, 401, 404 event, 409 not enough seats / event started |
| GET | `/api/bookings/me` | user | 200 `{ bookings }` (newest first, with event summary) | 401 |
| PATCH | `/api/bookings/:id/cancel` | owner | 200 `{ booking }` | 401, 403 not yours, 404, 409 already cancelled / event started |

Any route: 404 `NOT_FOUND` for unknown paths, 400 `INVALID_JSON`, 413 `PAYLOAD_TOO_LARGE` (over 10 KB), 500 `INTERNAL_ERROR`.

## Architecture

Each layer has one job. Routes and middleware decide who may call what; controllers only speak HTTP;
services hold every business rule (no `req`/`res`, so they are easy to test); models talk to MongoDB.

```mermaid
flowchart LR
  Client["React app / api.http"] --> Routes
  subgraph Express API
    Routes["routes/<br/>auth, events, bookings"] --> MW["middleware/<br/>helmet, cors, rate limit,<br/>authenticate, requireAdmin, validate"]
    MW --> Controllers["controllers/<br/>read request, send response"]
    Controllers --> Services["services/<br/>business rules"]
    Services --> Models["models/<br/>User, Event, Booking"]
    Services -.->|throw AppError| EH["errorHandler<br/>{ error: { code, message } }"]
  end
  Models --> DB[(MongoDB)]
```

## How overbooking is prevented

The classic bug is "read the seats, check, then save": two requests both read "1 seat left", both pass the
check, and both save. Here the check and the change happen in **one atomic MongoDB operation**
(`backend/src/services/bookingService.js`):

```js
const event = await Event.findOneAndUpdate(
  { _id: eventId, seatsAvailable: { $gte: tickets }, dateTime: { $gt: now } }, // only if enough seats and not started
  { $inc: { seatsAvailable: -tickets } },                                       // take them in the same step
  { returnDocument: "after" },
);
```

MongoDB applies this to one document at a time, so only one of two competing requests can match.
If nothing matched, a second read explains why (404, event started, or not enough seats).

- **Give-back on failure:** if saving the booking fails after the seats were taken, a `catch` adds them back
  with `$inc` and rethrows, so no seats are lost.
- **Cancel** flips the status with `findOneAndUpdate({ _id, status: "confirmed" })`, so a booking can't be
  cancelled twice, and then returns the seats.
- **Proof:** the test "never oversells: two bookings at the same moment for the last seats" sends two
  requests for 3 of the last 5 seats at the same time. Exactly one gets 201, the other 409, and 2 seats remain.
  Another test fakes a database failure during the save and checks that every seat comes back.

## Tests

```bash
cd backend
npm test                 # all 112 tests
npm run test:coverage    # same, with a coverage table
```

- **112 tests in 11 files**: API tests with Supertest against an in-memory MongoDB, plus unit tests for the
  auth middleware and the seed scripts. Backend features were written test-first (a `test:` commit before each `feat:` commit).
- **Coverage:** 90% of statements, 86% of branches, 88% of functions, 90% of lines.
  Services, controllers, routes, middleware and models are at or close to 100%. Not covered: `server.js` and the
  database connection (startup code) and the command-line part of the seed scripts.
- The frontend has a manual checklist instead of automated tests: [docs/MANUAL_TESTS.md](docs/MANUAL_TESTS.md)
  (why: [docs/DECISIONS.md](docs/DECISIONS.md)).
- CI runs all tests and the frontend build on every push and pull request.

## Deployment

Backend on Render, frontend on Vercel, data in MongoDB Atlas. Both deploy automatically from `main`, but only
after CI passes. Step-by-step guide: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

> **Cold start:** the backend runs on Render's free plan, which sleeps after about 15 minutes without traffic.
> The first request after that takes 30 to 60 seconds while it wakes up; then it is fast again.

## Known limitations and what I'd do next

- **Idempotency keys** for `POST /api/bookings`, so a retried request (double click, flaky network) can't book twice.
- **MongoDB transactions** to take seats and create the booking as one unit, instead of the give-back step.
- **Refresh tokens** and token revocation; today a JWT is valid for 1 day and logout only deletes it in the browser.
  Storing it in an httpOnly cookie would also protect it from XSS.
- **Pagination** for the events list and My bookings; everything is returned at once now.
- **Frontend tests** (Vitest + React Testing Library for login and booking, Playwright for one end-to-end flow).
- **Rate limit store** in Redis when running more than one server; the current counter lives in memory.
- **Admin view of past events**: the admin list uses the public endpoint, so past events can't be edited.
- **Seat maps, payments and e-mail tickets** are out of scope for the kata.

## Project structure

```
backend/   Express API: src/{routes,middleware,controllers,services,models,validators,config,scripts}, tests/{api,unit}
frontend/  React app: src/{pages,components}, src/api.js for every API call, public/events/ demo photos
docs/      DECISIONS.md, DEPLOYMENT.md, MANUAL_TESTS.md, README images
prompts/   AI pairing session logs (secrets redacted)
api.http   example request for every endpoint
render.yaml, frontend/vercel.json, docker-compose.yml, .github/workflows/ci.yml
```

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

## My AI Usage

**Tools I used.** I used Claude Code to build the project with me, and Claude chat as a tutor to understand concepts and review my code.

**How I set it up.** Before writing any code I wrote a `CLAUDE.md` with rules (`63d3c1e`): strict TDD (red, green, refactor) and stop after each step for my review; I decide when to commit; one commit per step; a co-author line only on commits Claude helped with; never print or commit secrets. Later I let it run simple cycles straight through, except my own cycles and refactors.

**Who wrote what.**

| Part | Who | Commits |
|---|---|---|
| Working agreement, health check, password hashing, login returning a JWT, wrong password → 401 | Me (with help from Claude chat on errors) | `63d3c1e`, `2cecdbc` `68d2640`, `fb7bc08` `83da2a8`, `f1e41cb`, `e76ed06` `28dcc07` |
| Duplicate event code → 409, get event by id, update to another event's code → 409 | Me, following step-by-step code and hints from Claude chat, which I typed in, ran and debugged | `54622bd` `98ed490`, `15600b7` `282cd55`, `41e6289` |
| Booking ticket-rule tests, and the first version of the booking validator and atomic seat update | Me (Claude fixed both) | `b3a68b7`, `506c3d9` |
| Everything else: setup, the rest of auth and events, search, bookings and cancel, seed scripts, the whole frontend and its redesigns, images, security, CI/CD, Docker, docs | Claude, reviewed by me | most of the 149 commits |

**How I checked the AI's work.** I read every plan before approving it and every summary after a step, ran the tests and clicked through the app myself, asked Claude to explain things I didn't understand (like middleware), and chose between the options it offered.

**Mistakes that were caught.**
- My update check (#8) ran *after* the database write; the unique index hid it. Claude found it by briefly removing the index and moved the check first (`83c9ee1`).
- In my B4 code an old route without validation was still listed first, and `AppError` was not imported (fixed in `506c3d9`).
- My B4 tests used an undefined `userToken`, so they crashed instead of failing (fixed in `b3a68b7`).
- In #4 my GREEN commit also changed the test, and in #8 I put the test and the code in one commit, so there was no separate RED.
- Claude made mistakes too: at the start it suggested adding its co-author line to my own commits (I said no), and once a commit message said I chose something that Claude chose (fixed before pushing).

**Where I steered the AI.** I picked the options in each plan: `PUT` for updates, no events in the past, the list shows only upcoming events (against Claude's suggestion), one atomic update against overbooking, API tests only (against its suggestion, to save time), block deleting events that have bookings, and counting sold tickets instead of a capacity field. I added delete-event and search to the plans, told Claude not to put its co-author line on my commits, rejected the redesign twice ("generic and AI-made", then "too cold"), and asked for CI, deployment, security hardening and Docker. I did the Render and Vercel setup myself.

**What I learned.** TDD as small red–green–refactor steps; preventing overbooking with one atomic `findOneAndUpdate` (`$gte` + `$inc`) instead of read-check-save; "check first, then write"; `$ne` to exclude the current event from the duplicate check; and `isValidObjectId` so a bad id gives 404, not 500.

**Honest reflection.** Claude wrote most of the code. Even in my own cycles I leaned on Claude chat for the code, so what I really own is understanding it: I can explain every rule and why it's built this way. My part was the decisions, reviewing, and some core logic (auth, the event checks, the first booking version). Next time I want to write more of the code myself, especially on the frontend.

_This section was drafted with Claude from my session log and git history, then reviewed and edited by me._
