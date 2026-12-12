// Set before the app is loaded, because config/env.js reads it at require time.
process.env.JWT_SECRET = "test-secret";

const request = require("supertest");
const app = require("../../src/app");
const db = require("../setup/db");
const { tokenFor } = require("../setup/tokens");
const Event = require("../../src/models/Event");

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
});
