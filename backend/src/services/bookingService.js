const Booking = require("../models/Booking");
const Event = require("../models/Event");

// The shape of a booking we send to the client.
function toPublicBooking(booking) {
  return {
    id: booking._id.toString(),
    eventId: booking.event.toString(),
    tickets: booking.tickets,
    status: booking.status,
    bookedAt: booking.bookedAt,
  };
}

async function create({ userId, eventId, tickets }) {
  // Take the seats in ONE database step ($inc), so two requests can't both
  // read the same number and overwrite each other.
  await Event.findByIdAndUpdate(eventId, { $inc: { seatsAvailable: -tickets } });

  const booking = await Booking.create({ user: userId, event: eventId, tickets });
  return toPublicBooking(booking);
}

module.exports = { create };
