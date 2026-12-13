# Manual test checklist (frontend)

The frontend has no automated tests (see [DECISIONS.md](DECISIONS.md)). The business rules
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
