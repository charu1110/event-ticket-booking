# Decisions

Short notes on the choices made during the kata, and why. Newest topics are at the bottom of each section.

## Backend

**Express 5 with a separate `app.js` and `server.js`.**
Express 5 sends errors from async handlers to the error handler by itself, so there is no try/catch in every
controller. `app.js` builds the app without connecting or listening, so Supertest can import it in tests.

**Layers: routes → middleware → controllers → services → models.**
Services hold every business rule and never see `req`/`res`; controllers only translate HTTP. One central
`errorHandler` turns every `AppError` into `{ error: { code, message } }`, so the error format can't drift.

**Tests against a real MongoDB in memory (mongodb-memory-server), set up explicitly in each test file.**
Mocks would hide query mistakes; an in-memory server is real MongoDB with no setup for reviewers.
Jest runs with `--experimental-vm-modules` because the MongoDB driver loads code with `import()`.

**Authentication trusts the JWT only** (`{ sub, role }`), with no database lookup per request. Simple and fast;
the trade-off is that a role change applies after the token expires (1 day). See "Known limitations" in the README.

**Seats are taken atomically** with one `findOneAndUpdate` (`seatsAvailable >= tickets` and `dateTime > now`
in the filter, `$inc` in the update). Chosen over a transaction because it is one document, simpler, and works
on any MongoDB. If saving the booking then fails, the seats are given back with `$inc`.
A concurrency test proves only one of two simultaneous last-seat bookings succeeds.

**Cancel flips the status atomically** (`findOneAndUpdate({ _id, status: "confirmed" })`), so a booking can't
be cancelled twice even by two requests at once.

**Invalid tickets → 400, not enough seats → 409.** A malformed request and a valid request that conflicts with
the current state are different problems, so they get different codes.

**Unique event codes are checked before writing, with the unique index as a safety net.** The check gives a clear
409 before anything changes; the index (mapped to 409 in the error handler) covers two requests at the same moment.

**`ticketsSold` is computed, not stored.** The seats bar needs a total. Instead of adding a `capacity` field that
admins would have to keep in sync, `GET /api/events` sums confirmed bookings with one aggregation:
total = `seatsAvailable + ticketsSold`.

**`imageUrl` is optional: an http(s) URL or a path starting with `/`.** `//host/x` and `javascript:` are refused.
Leaving it out of a PUT removes the image, because PUT replaces the whole event. Demo photos are local files in
`frontend/public/events/`, so they never break for evaluators.

**Admins only come from `npm run seed`.** There is no public way to become admin; register always creates a user.

**Security hardening:** helmet headers; a 10 KB JSON limit (our requests are tiny) with clean 413/400 answers
instead of 500s; a JSON 404 for unknown routes; a login rate limit of 10 tries per 15 minutes per IP
(in memory, fine for one instance; `trust proxy` is set for Render); CORS limited to `CLIENT_ORIGIN`.

## Frontend

**Manual checklist instead of automated tests.**
Every business rule lives in the backend and is covered there with TDD; the frontend shows forms and the
backend's messages, so frontend tests would mostly re-check tested rules. The browser checks (input limits,
hiding Cancel, the admin route guard) are conveniences: the backend checks everything again.
Trade-off: a broken form or redirect is only caught by hand ([MANUAL_TESTS.md](MANUAL_TESTS.md)).
Next step if the app grows: Vitest + React Testing Library for login and booking.

**One `api()` helper** adds the token, turns error JSON into a JS `Error`, and reads the API base URL from
`VITE_API_URL` (empty in development, where Vite proxies `/api`).

**Login state in `localStorage`.** Simple and survives a refresh; the trade-off is XSS exposure, noted in the README.

**Toasts for actions, inline messages for forms.** A booking or cancel result is a toast (with a link to My
Bookings after booking); a form error stays next to the form, where it can be fixed.

**Design: warm printed-ticket look.** Cream paper, charcoal text, one coral accent, warm category colours
(coral, teal, saffron, wine) with AA-checked text pairs; photos are tinted in their category colour so they look
like one brand; the condensed display font is used only for the featured event.

**Featured event = the biggest show in the next 30 days with seats left** (fallback: the soonest), loaded once
so it doesn't jump while filtering.

## Delivery

**CI on every push and pull request** runs the backend tests and the frontend build.

**Deploys only after CI passes.** Render waits for the GitHub checks (`autoDeployTrigger: checksPass`).
Vercel's deploy-on-push is turned off and a CI job calls its Deploy Hook after the checks pass.
Render (free) for the API and Vercel for the static frontend: both free, both deploy from GitHub.
