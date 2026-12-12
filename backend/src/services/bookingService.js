const Booking = require("../models/Booking");
const Event = require("../models/Event");
const AppError = require("../utils/AppError");

// The shape of a booking we send to the client.
function toPublicBooking(booking) {
  return {
    id: booking._id.toString(),
    eventId: booking.event.toString(),
    tickets: booking.tickets,
    totalPrice: booking.totalPrice,
    status: booking.status,
    bookedAt: booking.bookedAt,
  };
}

async function create({ userId, eventId, tickets }) {
  // Take the seats in ONE database step ($inc), so two requests can't both
  // read the same number and overwrite each other.
  const now = new Date();
  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      seatsAvailable: { $gte: tickets }, // only if enough seats
      dateTime: { $gt: now }, // only if the event hasn't started
    },
    { $inc: { seatsAvailable: -tickets } }, // take them in the same step
    { returnDocument: "after" },
  );
  if (!event) {
    // The update matched nothing. Find out why, so the error is clear.
    const existing = await Event.findById(eventId);
    if (!existing) {
      throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
    }
    if (existing.dateTime <= now) {
      throw new AppError(409, "EVENT_STARTED", "This event has already started");
    }
    throw new AppError(409, "NOT_ENOUGH_SEATS", "Not enough seats available");
  }

  // Price is copied now, so later price changes don't affect this booking.
  const booking = await Booking.create({
    user: userId,
    event: eventId,
    tickets,
    totalPrice: event.ticketPrice * tickets,
  });
  return toPublicBooking(booking);
}

module.exports = { create };
