# Decisions

Short notes on choices made during the kata, and why.

## Frontend: manual checklist instead of automated tests

**Decision:** The React frontend has no automated tests. It is checked with the manual checklist in the
[README](../README.md#manual-test-checklist-frontend).

**Why:**
- Every business rule lives in the backend and is covered there with TDD (Jest + Supertest): ticket
  limits, past events, owner-only cancel, no double cancel, unique event codes, admin-only routes.
  The frontend only shows forms and the backend's messages, so frontend tests would mostly re-check
  rules that are already tested.
- The browser checks in the frontend (min/max on inputs, hiding the Cancel button, the admin route
  guard) are only for a nicer experience. The backend checks everything again, so a frontend bug
  cannot break a rule.
- Time: the kata is time-boxed, and the TDD effort was better spent on the backend, where the risk is.

**Trade-off:** A UI regression (a broken form or a wrong redirect) would only be found by hand.
If the frontend grows, the first tests to add would be Vitest + React Testing Library tests for
login and booking.
