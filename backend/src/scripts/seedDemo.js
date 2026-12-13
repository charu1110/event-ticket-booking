const bcrypt = require("bcryptjs");
const env = require("../config/env"); // also loads .env
const { connectDB, disconnectDB } = require("../config/db");
const User = require("../models/User");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const bookingService = require("../services/bookingService");

// Demo data for trying the app: `npm run seed:demo`.
// Safe to run more than once: existing events, users and bookings are left alone
// (only the demo photo is refreshed). Photos live in frontend/public/events, see README credits.

const DEMO_EVENTS = [
  { eventCode: "DEMO-MONSOON", name: "Monsoon Beats Live", venue: "NSCI Dome, Mumbai", category: "concert", days: 9, time: "19:00", ticketPrice: 1499, seats: 400, imageUrl: "/events/monsoon-beats.webp" },
  { eventCode: "DEMO-INDIE", name: "Indie Nights: Bengaluru Sessions", venue: "Phoenix Marketcity Arena, Bengaluru", category: "concert", days: 16, time: "20:00", ticketPrice: 999, seats: 250, imageUrl: "/events/indie-nights.webp" },
  { eventCode: "DEMO-DEVCON", name: "DevCon India 2027", venue: "Bangalore International Exhibition Centre, Bengaluru", category: "conference", days: 23, time: "09:30", ticketPrice: 3499, seats: 600, imageUrl: "/events/devcon-india.webp" },
  { eventCode: "DEMO-AISUMMIT", name: "AI Builders Summit", venue: "HICC, Hyderabad", category: "conference", days: 30, time: "10:00", ticketPrice: 4999, seats: 120, imageUrl: "/events/ai-builders-summit.webp" },
  { eventCode: "DEMO-T20FINAL", name: "City Champions T20 Final", venue: "Eden Gardens, Kolkata", category: "sports", days: 12, time: "19:30", ticketPrice: 799, seats: 1500, imageUrl: "/events/t20-final.webp" },
  { eventCode: "DEMO-KABADDI", name: "Kabaddi Masters Cup", venue: "Jawaharlal Nehru Indoor Stadium, Chennai", category: "sports", days: 19, time: "18:00", ticketPrice: 499, seats: 800, imageUrl: "/events/kabaddi-masters.webp" },
  { eventCode: "DEMO-SHIMLA", name: "The Last Train to Shimla", venue: "Prithvi Theatre, Mumbai", category: "theatre", days: 14, time: "19:00", ticketPrice: 650, seats: 180, imageUrl: "/events/last-train-to-shimla.webp" },
  // Small venue: the bookings below leave only 3 seats, so it shows as almost sold out.
  { eventCode: "DEMO-STANDUP", name: "Saturday Night Stand-up", venue: "Tagore Theatre, Chandigarh", category: "theatre", days: 7, time: "20:30", ticketPrice: 599, seats: 12, imageUrl: "/events/saturday-standup.webp" },
];

const DEMO_USERS = [
  { name: "Priya Sharma", email: "priya@example.com", password: "demo-pass-123" },
  { name: "Rahul Verma", email: "rahul@example.com", password: "demo-pass-123" },
];

const DEMO_BOOKINGS = [
  { email: "priya@example.com", eventCode: "DEMO-MONSOON", tickets: 2 },
  { email: "priya@example.com", eventCode: "DEMO-STANDUP", tickets: 5 },
  { email: "priya@example.com", eventCode: "DEMO-DEVCON", tickets: 1 },
  { email: "rahul@example.com", eventCode: "DEMO-STANDUP", tickets: 4 },
  { email: "rahul@example.com", eventCode: "DEMO-T20FINAL", tickets: 3 },
  { email: "rahul@example.com", eventCode: "DEMO-SHIMLA", tickets: 2 },
];

// "in 9 days at 19:00" (server's local time) → a Date
function upcomingDate(days, time) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

async function seedDemo() {
  // $setOnInsert: fields only written when the event is new (seats, dates, ... are left alone).
  // $set imageUrl: always, so events made by an older seed also get their photo.
  for (const demo of DEMO_EVENTS) {
    const { eventCode, name, venue, category, ticketPrice, seats, imageUrl } = demo;
    await Event.updateOne(
      { eventCode },
      {
        $setOnInsert: { eventCode, name, venue, category, ticketPrice, seatsAvailable: seats, dateTime: upcomingDate(demo.days, demo.time) },
        $set: { imageUrl },
      },
      { upsert: true },
    );
  }

  for (const demo of DEMO_USERS) {
    const password = await bcrypt.hash(demo.password, 10);
    await User.updateOne(
      { email: demo.email },
      { $setOnInsert: { name: demo.name, email: demo.email, password, role: "user" } },
      { upsert: true },
    );
  }

  // Bookings go through bookingService, so seats are taken the same way as in the app.
  for (const demo of DEMO_BOOKINGS) {
    const user = await User.findOne({ email: demo.email });
    const event = await Event.findOne({ eventCode: demo.eventCode });
    const alreadyBooked = await Booking.exists({ user: user._id, event: event._id });
    if (!alreadyBooked) {
      await bookingService.create({ userId: user._id, eventId: event._id, tickets: demo.tickets });
    }
  }
}

// Runs only when started from the command line, not when a test requires this file.
if (require.main === module) {
  (async () => {
    try {
      await connectDB(env.mongoUri);
      await seedDemo();
      console.log(`Demo data ready: ${DEMO_EVENTS.length} events, ${DEMO_USERS.length} users, ${DEMO_BOOKINGS.length} bookings`);
    } catch (err) {
      console.error("Demo seeding failed:", err.message);
      process.exitCode = 1;
    } finally {
      await disconnectDB();
    }
  })();
}

module.exports = { seedDemo, DEMO_EVENTS, DEMO_USERS, DEMO_BOOKINGS };
