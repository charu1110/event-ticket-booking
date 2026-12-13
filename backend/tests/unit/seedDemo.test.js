const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const db = require("../setup/db");
const User = require("../../src/models/User");
const Event = require("../../src/models/Event");
const Booking = require("../../src/models/Booking");
const { seedDemo, DEMO_EVENTS, DEMO_USERS, DEMO_BOOKINGS } = require("../../src/scripts/seedDemo");

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

// Seats as they are now, by event code, so two runs can be compared.
async function seatsByCode() {
  const events = await Event.find().sort({ eventCode: 1 });
  return events.map((e) => `${e.eventCode}:${e.seatsAvailable}`);
}

describe("seedDemo", () => {
  it("creates upcoming events in all four categories", async () => {
    await seedDemo();

    const events = await Event.find();
    expect(events).toHaveLength(DEMO_EVENTS.length);
    expect(new Set(events.map((e) => e.category))).toEqual(
      new Set(["concert", "conference", "sports", "theatre"]),
    );
    events.forEach((e) => expect(e.dateTime > new Date()).toBe(true));
  });

  it("creates the demo users as normal users with hashed passwords", async () => {
    await seedDemo();

    for (const demo of DEMO_USERS) {
      const user = await User.findOne({ email: demo.email });
      expect(user.role).toBe("user");
      expect(await bcrypt.compare(demo.password, user.password)).toBe(true);
    }
  });

  it("creates the demo bookings and takes their seats", async () => {
    await seedDemo();

    expect(await Booking.countDocuments({ status: "confirmed" })).toBe(DEMO_BOOKINGS.length);
    // For every event: seats left + tickets booked = the seats it started with.
    for (const demo of DEMO_EVENTS) {
      const event = await Event.findOne({ eventCode: demo.eventCode });
      const booked = DEMO_BOOKINGS.filter((b) => b.eventCode === demo.eventCode).reduce((sum, b) => sum + b.tickets, 0);
      expect(event.seatsAvailable + booked).toBe(demo.seats);
    }
  });

  it("is safe to run twice: nothing is duplicated and seats don't drop again", async () => {
    await seedDemo();
    const before = await seatsByCode();

    await seedDemo();

    expect(await Event.countDocuments()).toBe(DEMO_EVENTS.length);
    expect(await User.countDocuments()).toBe(DEMO_USERS.length);
    expect(await Booking.countDocuments()).toBe(DEMO_BOOKINGS.length);
    expect(await seatsByCode()).toEqual(before);
  });

  it("gives every demo event a local photo, also events created by an older seed", async () => {
    // An older seed made this event without a photo.
    const old = DEMO_EVENTS[0];
    await Event.create({ ...old, seatsAvailable: old.seats, dateTime: new Date(Date.now() + 86400000) });

    await seedDemo();

    for (const demo of DEMO_EVENTS) {
      const event = await Event.findOne({ eventCode: demo.eventCode });
      expect(event.imageUrl).toMatch(/^\/events\/[a-z0-9-]+\.webp$/);
      // The file must really exist in the frontend, so no demo image is ever broken.
      const file = path.join(__dirname, "../../../frontend/public", event.imageUrl);
      expect(fs.existsSync(file)).toBe(true);
    }
  });
});
