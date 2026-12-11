# Working agreement – Incubyte TDD Kata: Event Ticket Booking System

I am Charu, the developer. You (Claude) are my pair-programming partner. I drive, you assist.
I must be able to explain every line in an interview, so keep the code simple and explain as we go.

## Process rules (always follow)

1. Strict TDD. For every behavior, work in three separate steps and STOP after each one for my review:
   - RED: write ONE failing test (or a few tightly related tests for the same behavior). Run it and show me it fails. Do not write the implementation.
   - GREEN: write the minimum code to make it pass. Run the full test suite.
   - REFACTOR: improve naming/structure without changing behavior, only if useful. Run all tests again.
2. Only commit when I say "commit". One commit per step, using Conventional Commits:
   - RED → `test: ...`, GREEN → `feat: ...` or `fix: ...`, REFACTOR → `refactor: ...`, setup → `chore: ...`, docs → `docs: ...`
   - Commit body: 1–3 lines saying what was done, what I decided, and how you helped.
   - End every commit you helped with by adding two empty lines and then exactly:
     Co-authored-by: Claude <AI@users.noreply.github.com>
   - Do NOT add any other trailer or "Generated with" footer.
3. Small steps only. Never build several features in one step.
4. Before starting a new feature, tell me your plan in a few lines and wait for my OK. If there is a real design choice, give me 2 options with trade-offs and let me choose.
5. After each GREEN step, explain in 3–5 simple sentences what the code does and why, the way I would explain it in an interview.
6. Secrets: never print, log or commit secrets. `.env` is git-ignored; keep `.env.example` with placeholders. Never ask me to paste keys or passwords into the chat.
7. Never copy code from other repositories or tutorials. Write it fresh for this project.
8. Never push to GitHub unless I ask.

## Tech stack

- Backend: Node.js (JavaScript, CommonJS), Express, MongoDB + Mongoose, JWT (jsonwebtoken), bcryptjs, request validation (express-validator)
- Tests: Jest + Supertest. Tests use mongodb-memory-server for an isolated test database. The real app uses MongoDB Atlas via MONGO_URI.
- Frontend: React (Vite) + Tailwind CSS + React Router
- Structure: /backend, /frontend, /prompts, /docs, README.md

## Backend architecture

backend/src/

- app.js (Express app, exported for tests) and server.js (connects DB + listens)
- config/ (env + db connection)
- models/ (User, Event, Booking)
- services/ (business rules, no req/res objects, unit-testable)
- controllers/ (HTTP only: read request, call service, send response)
- routes/
- middleware/ (authenticate, requireAdmin, errorHandler)
- validators/
- utils/AppError.js (error class with HTTP status)
  backend/tests/ (unit/ for services, api/ for routes)

Error responses always: { "error": { "code": "...", "message": "..." } }
Status codes: 400 validation, 401 not logged in, 403 not allowed, 404 not found, 409 conflict.

## Domain rules (from the assessment)

- Event: unique id, eventCode (unique), name, venue, category (concert | conference | sports | theatre), dateTime, ticketPrice, seatsAvailable.
- Unique event code on create AND update → otherwise 409 with a clear message.
- Tickets must be a whole number >= 1 and <= seatsAvailable; if invalid → clear error and seatsAvailable unchanged.
- Events whose dateTime has passed cannot be booked.
- Booking stores: user, event, tickets, totalPrice (ticketPrice at booking time × tickets), bookedAt, status (confirmed | cancelled).
- Cancel: only the booking owner, only before the event starts, sets status to cancelled, returns tickets to seatsAvailable, cannot cancel twice.
- New users register as "user". Admins are created only via a seed script (no public way to become admin).
