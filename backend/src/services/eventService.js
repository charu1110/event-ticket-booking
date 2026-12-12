const Event = require("../models/Event");
const AppError = require("../utils/AppError");
const mongoose = require("mongoose");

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

// Only these fields may be saved from a request body (nothing else sneaks in).
function pickEventFields(data) {
  const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = data;
  return { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable };
}

async function create(data) {
  const fields = pickEventFields(data);

  // Stop if this event code is already used.
  const existing = await Event.findOne({ eventCode: fields.eventCode });
  if (existing) {
    throw new AppError(409, "EVENT_CODE_TAKEN", "Event code already exists");
  }

  const event = await Event.create(fields);
  return toPublicEvent(event);
}

// Only events that haven't started yet, soonest first.
async function listUpcoming() {
  const events = await Event.find({ dateTime: { $gt: new Date() } }).sort({
    dateTime: 1,
  });
  return events.map(toPublicEvent);
}

async function getById(id) {
  // "abc" is not a real MongoDB id, so findById would crash (500). Stop early with a 404.
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
  }
  return toPublicEvent(event);
}

// PUT replaces the whole event with the (already validated) fields.
async function update(id, data) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
  }
  const fields = pickEventFields(data);

  // Is this code used by a DIFFERENT event? ($ne = "not equal", so we skip this event itself)
  // Checked BEFORE writing, so a rejected update never changes anything.
  const taken = await Event.findOne({ eventCode: fields.eventCode, _id: { $ne: id } });
  if (taken) {
    throw new AppError(409, "EVENT_CODE_TAKEN", "Event code already exists");
  }

  const event = await Event.findByIdAndUpdate(
    id,
    fields,
    { returnDocument: "after", runValidators: true }, // return the updated version
  );
  if (!event) {
    throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
  }
  return toPublicEvent(event);
}

// Named "remove" because "delete" is a reserved word in JavaScript.
async function remove(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
  }
  const event = await Event.findByIdAndDelete(id);
  if (!event) {
    throw new AppError(404, "EVENT_NOT_FOUND", "Event not found");
  }
}

module.exports = { create, listUpcoming, getById, update, remove };
