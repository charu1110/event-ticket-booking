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
const nextMonth = new Date(Date.now() + 30 * DAY).toISOString();

const validEvent = {
  eventCode: "ROCK2027",
  name: "Rock Night",
  venue: "City Arena",
  category: "concert",
  dateTime: nextMonth,
  ticketPrice: 1500,
  seatsAvailable: 200,
};

describe("POST /api/events", () => {
  it("lets an admin create an event and returns it with 201", async () => {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${tokenFor("admin")}`)
      .send(validEvent);

    expect(res.statusCode).toBe(201);
    expect(res.body.event).toEqual({
      id: expect.any(String),
      ...validEvent,
    });
  });

  it("returns 401 when there is no token", async () => {
    const res = await request(app).post("/api/events").send(validEvent);

    expect(res.statusCode).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
    expect(await Event.countDocuments()).toBe(0);
  });

  it("returns 403 when a normal user tries to create an event", async () => {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${tokenFor("user")}`)
      .send(validEvent);

    expect(res.statusCode).toBe(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
    expect(await Event.countDocuments()).toBe(0);
  });

  const yesterday = new Date(Date.now() - DAY).toISOString();

  it.each([
    ["the event code is missing", { eventCode: "" }, "Event code is required"],
    ["the name is missing", { name: "" }, "Name is required"],
    ["the venue is missing", { venue: "" }, "Venue is required"],
    [
      "the category is not allowed",
      { category: "opera" },
      "Category must be one of: concert, conference, sports, theatre",
    ],
    [
      "the ticket price is negative",
      { ticketPrice: -1 },
      "Ticket price must be a number of 0 or more",
    ],
    [
      "the seats are not a whole number",
      { seatsAvailable: 10.5 },
      "Seats available must be a whole number of 0 or more",
    ],
    [
      "the seats are negative",
      { seatsAvailable: -1 },
      "Seats available must be a whole number of 0 or more",
    ],
    [
      "the date is not a valid date",
      { dateTime: "not-a-date" },
      "Date and time must be a valid date",
    ],
    [
      "the date is in the past",
      { dateTime: yesterday },
      "Date and time must be in the future",
    ],
  ])("returns 400 when %s", async (_case, override, message) => {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${tokenFor("admin")}`)
      .send({ ...validEvent, ...override });

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({
      error: { code: "VALIDATION_ERROR", message },
    });
    expect(await Event.countDocuments()).toBe(0);
  });

  it("returns 409 when the event code already exists", async () => {
    const token = tokenFor("admin");

    // 1. Create the event once (this one should work)
    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send(validEvent);

    // 2. Try to create the SAME event again
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send(validEvent);

    // 3. Check the answer
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EVENT_CODE_TAKEN");

    // 4. Only one event should be in the database
    expect(await Event.countDocuments()).toBe(1);
  });
});

describe("GET /api/events", () => {
  it("returns only upcoming events, soonest first, without needing a token", async () => {
    // Saved straight to the database, because the API refuses past dates.
    await Event.create([
      {
        ...validEvent,
        eventCode: "LATER",
        dateTime: new Date(Date.now() + 60 * DAY),
      },
      {
        ...validEvent,
        eventCode: "PAST",
        dateTime: new Date(Date.now() - DAY),
      },
      {
        ...validEvent,
        eventCode: "SOON",
        dateTime: new Date(Date.now() + 10 * DAY),
      },
    ]);

    const res = await request(app).get("/api/events");

    expect(res.statusCode).toBe(200);
    expect(res.body.events.map((e) => e.eventCode)).toEqual(["SOON", "LATER"]);
    expect(res.body.events[0]).toEqual({
      id: expect.any(String),
      ...validEvent,
      eventCode: "SOON",
      dateTime: expect.any(String),
      ticketsSold: 0,
    });
  });

  it("includes ticketsSold: the tickets of confirmed bookings only", async () => {
    const event = await Event.create({ ...validEvent, seatsAvailable: 10 });
    const booking = { user: "000000000000000000000001", event: event._id, totalPrice: 1 };
    await Booking.create([
      { ...booking, tickets: 3 },
      { ...booking, tickets: 2 },
      { ...booking, tickets: 4, status: "cancelled" }, // given back, so not sold
    ]);

    const res = await request(app).get("/api/events");

    expect(res.body.events[0].ticketsSold).toBe(5);
  });
});

describe("GET /api/events search", () => {
  const inDays = (n) => new Date(Date.now() + n * DAY);

  beforeEach(async () => {
    await Event.create([
      { ...validEvent, eventCode: "ROCK1", name: "Rock Night", venue: "City Arena", category: "concert", dateTime: inDays(10) },
      { ...validEvent, eventCode: "JAZZ1", name: "Jazz Evening", venue: "Rockport Hall", category: "concert", dateTime: inDays(20) },
      { ...validEvent, eventCode: "TECH1", name: "Tech Summit", venue: "Expo Centre", category: "conference", dateTime: inDays(30) },
      { ...validEvent, eventCode: "FOOT1", name: "Football Final", venue: "National Stadium", category: "sports", dateTime: inDays(40) },
      { ...validEvent, eventCode: "OLDROCK", name: "Old Rock Show", venue: "City Arena", category: "concert", dateTime: inDays(-1) },
    ]);
  });

  const codes = (res) => res.body.events.map((e) => e.eventCode);

  it("matches q against name or venue, partial and case-insensitive (upcoming only)", async () => {
    const res = await request(app).get("/api/events").query({ q: "ROCK" });

    expect(res.statusCode).toBe(200);
    expect(codes(res)).toEqual(["ROCK1", "JAZZ1"]);
  });

  it("treats q as plain text, not as a pattern", async () => {
    const res = await request(app).get("/api/events").query({ q: ".*" });

    expect(res.statusCode).toBe(200);
    expect(codes(res)).toEqual([]);
  });

  it("filters by category", async () => {
    const res = await request(app).get("/api/events").query({ category: "concert" });

    expect(res.statusCode).toBe(200);
    expect(codes(res)).toEqual(["ROCK1", "JAZZ1"]);
  });

  it("combines category with q", async () => {
    // "al" matches Rockport Hall (concert) and National Stadium (sports).
    const res = await request(app)
      .get("/api/events")
      .query({ q: "al", category: "sports" });

    expect(codes(res)).toEqual(["FOOT1"]);
  });

  it("filters by a from/to date range", async () => {
    const res = await request(app)
      .get("/api/events")
      .query({ from: inDays(15).toISOString(), to: inDays(35).toISOString() });

    expect(res.statusCode).toBe(200);
    expect(codes(res)).toEqual(["JAZZ1", "TECH1"]);
  });

  it("still leaves out past events when from is in the past", async () => {
    const res = await request(app)
      .get("/api/events")
      .query({ from: inDays(-5).toISOString(), to: inDays(15).toISOString() });

    expect(codes(res)).toEqual(["ROCK1"]);
  });

  it.each([
    [
      "the category is unknown",
      "category=opera",
      "Category must be one of: concert, conference, sports, theatre",
    ],
    ["from is not a date", "from=not-a-date", "From must be a valid date"],
    ["to is not a date", "to=not-a-date", "To must be a valid date"],
    ["q is sent more than once", "q=a&q=b", "Search text must be a single value"],
  ])("returns 400 when %s", async (_case, queryString, message) => {
    const res = await request(app).get(`/api/events?${queryString}`);

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ error: { code: "VALIDATION_ERROR", message } });
  });
});

describe("GET /api/events/:id", () => {
  it("returns the event when the id exists", async () => {
    const saved = await Event.create(validEvent);

    const res = await request(app).get(`/api/events/${saved._id}`);

    expect(res.status).toBe(200);
    expect(res.body.event.eventCode).toBe(validEvent.eventCode);
  });

  it.each([
    ["an unknown id", "000000000000000000000000"],
    ["a malformed id", "abc"],
  ])("returns 404 for %s", async (_label, id) => {
    const res = await request(app).get(`/api/events/${id}`);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("EVENT_NOT_FOUND");
  });
});

describe("PUT /api/events/:id", () => {
  const updatedEvent = {
    eventCode: "ROCK2027",
    name: "Rock Night: Encore",
    venue: "Grand Hall",
    category: "concert",
    dateTime: new Date(Date.now() + 45 * DAY).toISOString(),
    ticketPrice: 1800,
    seatsAvailable: 150,
  };

  it("lets an admin replace an event and returns the updated event", async () => {
    const saved = await Event.create(validEvent);

    const res = await request(app)
      .put(`/api/events/${saved._id}`)
      .set("Authorization", `Bearer ${tokenFor("admin")}`)
      .send(updatedEvent);

    expect(res.statusCode).toBe(200);
    expect(res.body.event).toEqual({
      id: saved._id.toString(),
      ...updatedEvent,
    });

    // The change is really saved, not just echoed back.
    const inDb = await Event.findById(saved._id);
    expect(inDb.name).toBe("Rock Night: Encore");
    expect(inDb.seatsAvailable).toBe(150);
  });

  it("returns 401 without a token and 403 for a normal user", async () => {
    const saved = await Event.create(validEvent);

    const noToken = await request(app)
      .put(`/api/events/${saved._id}`)
      .send(updatedEvent);
    const asUser = await request(app)
      .put(`/api/events/${saved._id}`)
      .set("Authorization", `Bearer ${tokenFor("user")}`)
      .send(updatedEvent);

    expect(noToken.statusCode).toBe(401);
    expect(asUser.statusCode).toBe(403);
    expect((await Event.findById(saved._id)).name).toBe(validEvent.name);
  });

  it("uses the same validation as create (400) and leaves the event unchanged", async () => {
    const saved = await Event.create(validEvent);

    const res = await request(app)
      .put(`/api/events/${saved._id}`)
      .set("Authorization", `Bearer ${tokenFor("admin")}`)
      .send({ ...updatedEvent, ticketPrice: -5 });

    expect(res.statusCode).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect((await Event.findById(saved._id)).ticketPrice).toBe(
      validEvent.ticketPrice,
    );
  });

  it("returns 409 when updating to another event's code", async () => {
    await Event.create({ ...validEvent, eventCode: "AAA1" });
    const b = await Event.create({ ...validEvent, eventCode: "BBB1" });

    const res = await request(app)
      .put(`/api/events/${b._id}`)
      .set("Authorization", `Bearer ${tokenFor("admin")}`)
      .send({ ...validEvent, eventCode: "AAA1" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EVENT_CODE_TAKEN");
    const bAfter = await Event.findById(b._id);
    expect(bAfter.eventCode).toBe("BBB1"); // B was not changed
  });

  it("lets an admin keep the event's own code", async () => {
    const a = await Event.create({ ...validEvent, eventCode: "AAA1" });

    const res = await request(app)
      .put(`/api/events/${a._id}`)
      .set("Authorization", `Bearer ${tokenFor("admin")}`)
      .send({ ...validEvent, eventCode: "AAA1", name: "New name" });

    expect(res.status).toBe(200);
    expect(res.body.event.name).toBe("New name");
  });

  it.each([
    ["an unknown id", "000000000000000000000000"],
    ["a malformed id", "abc"],
  ])("returns 404 when updating %s", async (_label, id) => {
    const res = await request(app)
      .put(`/api/events/${id}`)
      .set("Authorization", `Bearer ${tokenFor("admin")}`)
      .send(updatedEvent);

    expect(res.statusCode).toBe(404);
    expect(res.body.error.code).toBe("EVENT_NOT_FOUND");
    expect(await Event.countDocuments()).toBe(0);
  });
});

describe("DELETE /api/events/:id", () => {
  it("lets an admin delete an event: 204 with no body, then it is gone", async () => {
    const saved = await Event.create(validEvent);

    const res = await request(app)
      .delete(`/api/events/${saved._id}`)
      .set("Authorization", `Bearer ${tokenFor("admin")}`);

    expect(res.statusCode).toBe(204);
    expect(res.text).toBe("");

    const after = await request(app).get(`/api/events/${saved._id}`);
    expect(after.statusCode).toBe(404);
  });

  it("returns 401 without a token and 403 for a normal user", async () => {
    const saved = await Event.create(validEvent);

    const noToken = await request(app).delete(`/api/events/${saved._id}`);
    const asUser = await request(app)
      .delete(`/api/events/${saved._id}`)
      .set("Authorization", `Bearer ${tokenFor("user")}`);

    expect(noToken.statusCode).toBe(401);
    expect(asUser.statusCode).toBe(403);
    expect(await Event.countDocuments()).toBe(1);
  });

  it.each([
    ["an unknown id", "000000000000000000000000"],
    ["a malformed id", "abc"],
  ])("returns 404 when deleting %s", async (_label, id) => {
    const res = await request(app)
      .delete(`/api/events/${id}`)
      .set("Authorization", `Bearer ${tokenFor("admin")}`);

    expect(res.statusCode).toBe(404);
    expect(res.body.error.code).toBe("EVENT_NOT_FOUND");
  });
});

describe("event imageUrl", () => {
  const create = (imageUrl) =>
    request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${tokenFor("admin")}`)
      .send({ ...validEvent, imageUrl });

  it.each([
    ["a full https URL", "https://images.example.com/rock-night.webp"],
    ["a path on this site", "/events/rock-night.webp"],
  ])("accepts %s and returns it", async (_label, imageUrl) => {
    const res = await create(imageUrl);

    expect(res.statusCode).toBe(201);
    expect(res.body.event.imageUrl).toBe(imageUrl);
  });

  it("is optional: an event without one has no imageUrl", async () => {
    const res = await create(undefined);

    expect(res.statusCode).toBe(201);
    expect(res.body.event.imageUrl).toBeUndefined();
  });

  it.each([
    ["plain text", "rock night photo"],
    ["another protocol", "ftp://example.com/rock.webp"],
    ["a script URL", "javascript:alert(1)"],
    ["a protocol-relative URL", "//evil.example.com/rock.webp"],
  ])("returns 400 for %s", async (_label, imageUrl) => {
    const res = await create(imageUrl);

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: "Image URL must be an http(s) URL or a path starting with /",
      },
    });
    expect(await Event.countDocuments()).toBe(0);
  });

  it("is removed when an update leaves it out", async () => {
    const saved = await Event.create({ ...validEvent, imageUrl: "/events/old.webp" });
    const { imageUrl, ...withoutImage } = { ...validEvent, name: "Rock Night: Encore" };

    const res = await request(app)
      .put(`/api/events/${saved._id}`)
      .set("Authorization", `Bearer ${tokenFor("admin")}`)
      .send(withoutImage);

    expect(res.statusCode).toBe(200);
    expect(res.body.event.imageUrl).toBeUndefined();
    expect((await Event.findById(saved._id)).imageUrl).toBeUndefined();
  });
});
