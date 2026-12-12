const Event = require("../models/Event");

// The shape of an event we send to the client.
function toPublicEvent(event) {
  return {
    id: event._id.toString(),
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: event.dateTime,
    ticketPrice: event.ticketPrice,
    seatsAvailable: event.seatsAvailable,
  };
}

async function create(data) {
  // Pick the allowed fields explicitly, so nothing else from the body is saved.
  const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = data;
  const event = await Event.create({
    eventCode,
    name,
    venue,
    category,
    dateTime,
    ticketPrice,
    seatsAvailable,
  });
  return toPublicEvent(event);
}

module.exports = { create };
