# Event Ticket Booking System

Incubyte TDD kata: a ticket booking app with an Express + MongoDB backend and a React frontend.

## Backend

Requirements: Node.js 20+ and a MongoDB connection string (MongoDB Atlas) for running the real app.

```bash
cd backend
npm install
cp .env.example .env   # then fill in your own values
npm run dev            # start with auto-reload
npm test               # run tests (uses an in-memory MongoDB, no .env needed)
```

## Project structure

- `backend/` – Express API (`src/`) and tests (`tests/unit`, `tests/api`)
- `frontend/` – React app (coming later)
- `docs/` – notes and documentation
- `prompts/` – AI prompts used while pairing
