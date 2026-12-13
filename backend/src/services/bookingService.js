const Booking = require("../models/Booking");
const Event = require("../models/Event");
const AppError = require("../utils/AppError");
const mongoose = require("mongoose");

// The shape of a booking we send to the client.
function toPublicBooking(booking) {
  return {
    id: booking._id.toString(),
    eventId: booking.event ? booking.event.toString() : null,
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
  let booking;
  try {
    booking = await Booking.create({
      user: userId,
      event: eventId,
      tickets,
      totalPrice: event.ticketPrice * tickets,
    });
  } catch (err) {
    // The seats were already taken above; give them back so none are lost.
    await Event.updateOne({ _id: eventId }, { $inc: { seatsAvailable: tickets } });
    throw err;
  }
  return toPublicBooking(booking);
}

// The logged-in user's bookings, newest first, with a short summary of each event.
async function listMine(userId) {
  const bookings = await Booking.find({ user: userId })
    .sort({ bookedAt: -1 })
    .populate("event"); // replace the event id with the event document

  return bookings.map((booking) => {
    const event = booking.event; // null if the event was deleted later
    return {
      ...toPublicBooking({ ...booking.toObject(), event: event ? event._id : null }),
      event: event
        ? { id: event._id.toString(), name: event.name, venue: event.venue, category: event.category, dateTime: event.dateTime, imageUrl: event.imageUrl }
        : null,
    };
  });
}

function bookingNotFound() {
  return new AppError(404, "BOOKING_NOT_FOUND", "Booking not found");
}

async function cancel({ bookingId, userId }) {
  if (!mongoose.isValidObjectId(bookingId)) {
    throw bookingNotFound();
  }
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw bookingNotFound();
  }
  if (booking.user.toString() !== userId) {
    throw new AppError(403, "FORBIDDEN", "You can only cancel your own bookings");
  }

  // Cancelling is only allowed before the event starts.
  const event = await Event.findById(booking.event);
  if (event && event.dateTime <= new Date()) {
    throw new AppError(409, "EVENT_STARTED", "This event has already started");
  }

  // Switch confirmed -> cancelled in ONE database step. If two cancels arrive
  // together, only one can match "status: confirmed"; the other gets null.
  const cancelled = await Booking.findOneAndUpdate(
    { _id: bookingId, status: "confirmed" },
    { status: "cancelled" },
    { returnDocument: "after" },
  );
  if (!cancelled) {
    throw new AppError(409, "ALREADY_CANCELLED", "This booking is already cancelled");
  }

  // Only the request that cancelled it gives the tickets back.
  await Event.updateOne(
    { _id: booking.event },
    { $inc: { seatsAvailable: booking.tickets } },
  );
  return toPublicBooking(cancelled);
}

module.exports = { create, listMine, cancel };
