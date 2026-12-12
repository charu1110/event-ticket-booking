const Booking = require("../models/Booking");
const Event = require("../models/Event");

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
  const event = await Event.findByIdAndUpdate(eventId, {
    $inc: { seatsAvailable: -tickets },
  });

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
