// Set before the app is loaded, because config/env.js reads it at require time.
process.env.JWT_SECRET = "test-secret";

const request = require("supertest");
const app = require("../../src/app");
const db = require("../setup/db");
const { tokenFor } = require("../setup/tokens");
const Event = require("../../src/models/Event");
const Booking = require("../../src/models/Booking");

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const DAY = 24 * 60 * 60 * 1000;
const USER_ID = "000000000000000000000001"; // tokenFor() uses this id by default

// An upcoming event with 200 seats at 1500 each, saved straight to the database.
function createEvent(overrides = {}) {
  return Event.create({
    eventCode: "ROCK2027",
    name: "Rock Night",
    venue: "City Arena",
    category: "concert",
    dateTime: new Date(Date.now() + 30 * DAY),
    ticketPrice: 1500,
    seatsAvailable: 200,
    ...overrides,
  });
}

describe("POST /api/bookings", () => {
  it("books tickets for a logged-in user: 201 and the seats go down", async () => {
    const event = await createEvent();

    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${tokenFor("user")}`)
      .send({ eventId: event._id.toString(), tickets: 3 });

    expect(res.statusCode).toBe(201);
    expect(res.body.booking).toMatchObject({
      id: expect.any(String),
      eventId: event._id.toString(),
      tickets: 3,
      status: "confirmed",
      bookedAt: expect.any(String),
    });

    expect((await Event.findById(event._id)).seatsAvailable).toBe(197);

    const saved = await Booking.findById(res.body.booking.id);
    expect(saved.user.toString()).toBe(USER_ID);
  });

  it("returns 401 when not logged in, and books nothing", async () => {
    const event = await createEvent();

    const res = await request(app)
      .post("/api/bookings")
      .send({ eventId: event._id.toString(), tickets: 3 });

    expect(res.statusCode).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
    expect((await Event.findById(event._id)).seatsAvailable).toBe(200);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it("stores totalPrice from the price at booking time, even if the price changes later", async () => {
    const event = await createEvent({ ticketPrice: 1500 });

    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${tokenFor("user")}`)
      .send({ eventId: event._id.toString(), tickets: 2 });

    expect(res.statusCode).toBe(201);
    expect(res.body.booking.totalPrice).toBe(3000);

    // The admin raises the price afterwards...
    await Event.findByIdAndUpdate(event._id, { ticketPrice: 2000 });

    // ...but the booking keeps the price the user actually paid.
    const saved = await Booking.findById(res.body.booking.id);
    expect(saved.totalPrice).toBe(3000);
  });
  it.each([
    ["zero", 0],
    ["negative", -1],
    ["a decimal", 1.5],
    ["text", "abc"],
    ["missing", undefined],
  ])("returns 400 when tickets is %s", async (_label, tickets) => {
    const event = await createEvent({ seatsAvailable: 10 });

    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${tokenFor("user")}`)
      .send({ eventId: event._id.toString(), tickets });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    const after = await Event.findById(event._id);
    expect(after.seatsAvailable).toBe(10); // seats unchanged
    expect(await Booking.countDocuments()).toBe(0); // nothing saved
  });

  it("returns 409 when there are not enough seats", async () => {
    const event = await createEvent({ seatsAvailable: 2 });

    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${tokenFor("user")}`)
      .send({ eventId: event._id.toString(), tickets: 3 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("NOT_ENOUGH_SEATS");
    const after = await Event.findById(event._id);
    expect(after.seatsAvailable).toBe(2);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it.each([
    ["missing", undefined],
    ["malformed", "abc"],
  ])("returns 400 when eventId is %s", async (_label, eventId) => {
    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${tokenFor("user")}`)
      .send({ eventId, tickets: 2 });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: { code: "VALIDATION_ERROR", message: "A valid event id is required" },
    });
    expect(await Booking.countDocuments()).toBe(0);
  });

  it("returns 404 when the event does not exist", async () => {
    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${tokenFor("user")}`)
      .send({ eventId: "000000000000000000000000", tickets: 2 });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("EVENT_NOT_FOUND");
    expect(await Booking.countDocuments()).toBe(0);
  });

  it("returns 409 when the event has already started, and takes no seats", async () => {
    const event = await createEvent({ dateTime: new Date(Date.now() - 60 * 1000) });

    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${tokenFor("user")}`)
      .send({ eventId: event._id.toString(), tickets: 2 });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      error: { code: "EVENT_STARTED", message: "This event has already started" },
    });
    expect((await Event.findById(event._id)).seatsAvailable).toBe(200);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it("never oversells: two bookings at the same moment for the last seats", async () => {
    const event = await createEvent({ seatsAvailable: 5 });
    const book = (userId) =>
      request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${tokenFor("user", userId)}`)
        .send({ eventId: event._id.toString(), tickets: 3 });

    // Both requests are sent together; only one can get 3 of the 5 seats.
    const results = await Promise.all([
      book("000000000000000000000001"),
      book("000000000000000000000002"),
    ]);

    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect((await Event.findById(event._id)).seatsAvailable).toBe(2);
    expect(await Booking.countDocuments()).toBe(1);
  });

  it("gives the seats back if saving the booking fails", async () => {
    const event = await createEvent({ seatsAvailable: 200 });
    // Simulate the database failing right after the seats were taken.
    jest.spyOn(Booking, "create").mockRejectedValueOnce(new Error("save failed"));
    jest.spyOn(console, "error").mockImplementation(() => {}); // keep the 500 log quiet

    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${tokenFor("user")}`)
      .send({ eventId: event._id.toString(), tickets: 3 });
    jest.restoreAllMocks(); // undo the fakes before checking, so a failure can't leak them

    expect(res.status).toBe(500);
    expect((await Event.findById(event._id)).seatsAvailable).toBe(200);
    expect(await Booking.countDocuments()).toBe(0);
  });
});

const OTHER_USER_ID = "000000000000000000000002";

// A booking saved straight to the database (no seat changes), for list/cancel tests.
function createBooking(event, overrides = {}) {
  return Booking.create({
    user: USER_ID,
    event: event._id,
    tickets: 2,
    totalPrice: event.ticketPrice * 2,
    ...overrides,
  });
}

describe("GET /api/bookings/me", () => {
  it("lists only my bookings, newest first, with the event's details", async () => {
    const event = await createEvent({ imageUrl: "/events/rock-night.webp" });
    await createBooking(event, { bookedAt: new Date(Date.now() - 2 * DAY), tickets: 1 });
    await createBooking(event, { bookedAt: new Date(Date.now() - DAY), tickets: 4 });
    await createBooking(event, { user: OTHER_USER_ID, tickets: 9 });

    const res = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${tokenFor("user")}`);

    expect(res.status).toBe(200);
    expect(res.body.bookings.map((b) => b.tickets)).toEqual([4, 1]);
    expect(res.body.bookings[0].event).toEqual({
      id: event._id.toString(),
      name: "Rock Night",
      venue: "City Arena",
      category: "concert",
      dateTime: event.dateTime.toISOString(),
      imageUrl: "/events/rock-night.webp",
    });
  });

  it("returns 401 when not logged in", async () => {
    const res = await request(app).get("/api/bookings/me");

    expect(res.status).toBe(401);
  });
});

describe("PATCH /api/bookings/:id/cancel", () => {
  const cancel = (bookingId, userId) =>
    request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${tokenFor("user", userId)}`);

  it("cancels my booking and gives the seats back", async () => {
    // 198 left because this booking already holds 2 of the 200 seats.
    const event = await createEvent({ seatsAvailable: 198 });
    const booking = await createBooking(event);

    const res = await cancel(booking._id);

    expect(res.status).toBe(200);
    expect(res.body.booking).toMatchObject({
      id: booking._id.toString(),
      status: "cancelled",
      tickets: 2,
    });
    expect((await Booking.findById(booking._id)).status).toBe("cancelled");
    expect((await Event.findById(event._id)).seatsAvailable).toBe(200);
  });

  it.each([
    ["an unknown id", "000000000000000000000000"],
    ["a malformed id", "abc"],
  ])("returns 404 for %s", async (_label, id) => {
    const res = await cancel(id);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("BOOKING_NOT_FOUND");
  });

  it("returns 401 when not logged in", async () => {
    const event = await createEvent();
    const booking = await createBooking(event);

    const res = await request(app).patch(`/api/bookings/${booking._id}/cancel`);

    expect(res.status).toBe(401);
    expect((await Booking.findById(booking._id)).status).toBe("confirmed");
  });

  it("returns 403 when someone else tries to cancel my booking, and changes nothing", async () => {
    const event = await createEvent({ seatsAvailable: 198 });
    const booking = await createBooking(event); // belongs to USER_ID

    const res = await cancel(booking._id, OTHER_USER_ID);

    expect(res.status).toBe(403);
    expect(res.body).toEqual({
      error: { code: "FORBIDDEN", message: "You can only cancel your own bookings" },
    });
    expect((await Booking.findById(booking._id)).status).toBe("confirmed");
    expect((await Event.findById(event._id)).seatsAvailable).toBe(198);
  });

  it("returns 409 when cancelling twice, and gives the seats back only once", async () => {
    const event = await createEvent({ seatsAvailable: 198 });
    const booking = await createBooking(event);

    const first = await cancel(booking._id);
    const second = await cancel(booking._id);

    expect(first.status).toBe(200);
    expect(second.status).toBe(409);
    expect(second.body).toEqual({
      error: { code: "ALREADY_CANCELLED", message: "This booking is already cancelled" },
    });
    expect((await Event.findById(event._id)).seatsAvailable).toBe(200);
  });

  it("gives the seats back only once even if two cancels arrive together", async () => {
    const event = await createEvent({ seatsAvailable: 198 });
    const booking = await createBooking(event);

    const results = await Promise.all([cancel(booking._id), cancel(booking._id)]);

    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await Event.findById(event._id)).seatsAvailable).toBe(200);
  });

  it("returns 409 when the event has already started, and changes nothing", async () => {
    const event = await createEvent({
      seatsAvailable: 198,
      dateTime: new Date(Date.now() - 60 * 1000),
    });
    const booking = await createBooking(event);

    const res = await cancel(booking._id);

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      error: { code: "EVENT_STARTED", message: "This event has already started" },
    });
    expect((await Booking.findById(booking._id)).status).toBe("confirmed");
    expect((await Event.findById(event._id)).seatsAvailable).toBe(198);
  });
});

describe("DELETE /api/events/:id when the event has bookings", () => {
  const deleteEvent = (eventId) =>
    request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${tokenFor("admin")}`);

  it("returns 409 and keeps the event when it has confirmed bookings", async () => {
    const event = await createEvent();
    await createBooking(event);

    const res = await deleteEvent(event._id);

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      error: {
        code: "EVENT_HAS_BOOKINGS",
        message: "Cannot delete an event that has confirmed bookings",
      },
    });
    expect(await Event.exists({ _id: event._id })).toBeTruthy();
  });

  it("still deletes an event whose bookings are all cancelled", async () => {
    const event = await createEvent();
    await createBooking(event, { status: "cancelled" });

    const res = await deleteEvent(event._id);

    expect(res.status).toBe(204);
    expect(await Event.exists({ _id: event._id })).toBeFalsy();
  });
});
