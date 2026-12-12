const Event = require("../models/Event");
const AppError = require("../utils/AppError");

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
  const {
    eventCode,
    name,
    venue,
    category,
    dateTime,
    ticketPrice,
    seatsAvailable,
  } = data;

  // Stop if this event code is already used.
  const existing = await Event.findOne({ eventCode });
  if (existing) {
    throw new AppError(409, "EVENT_CODE_TAKEN", "Event code already exists");
  }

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

// Only events that haven't started yet, soonest first.
async function listUpcoming() {
  const events = await Event.find({ dateTime: { $gt: new Date() } }).sort({
    dateTime: 1,
  });
  return events.map(toPublicEvent);
}

module.exports = { create, listUpcoming };
