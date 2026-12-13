const Event = require("../models/Event");
const Booking = require("../models/Booking");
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
    imageUrl: event.imageUrl, // left out of the JSON when there is none
  };
}

// The one "not found" error for events, so the code and message never drift apart.
function eventNotFound() {
  return new AppError(404, "EVENT_NOT_FOUND", "Event not found");
}

// "abc" is not a real MongoDB id, so a query with it would crash (500). Treat it as not found.
function assertValidId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw eventNotFound();
  }
}

// Only these fields may be saved from a request body (nothing else sneaks in).
function pickEventFields(data) {
  const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable, imageUrl } = data;
  const fields = { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable };
  if (imageUrl) fields.imageUrl = imageUrl; // optional, so only saved when given
  return fields;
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

// Turn user text into a safe pattern: characters like . * ( mean nothing special.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Only events that haven't started yet, soonest first, with optional search.
async function listUpcoming({ q, category, from, to } = {}) {
  // Always "after now"; from/to can only narrow it further.
  const filter = { dateTime: { $gt: new Date() } };
  if (from) {
    filter.dateTime.$gte = new Date(from);
  }
  if (to) {
    filter.dateTime.$lte = new Date(to);
  }

  if (q) {
    const pattern = new RegExp(escapeRegex(q), "i"); // "i" = ignore upper/lower case
    filter.$or = [{ name: pattern }, { venue: pattern }];
  }
  if (category) {
    filter.category = category;
  }

  const events = await Event.find(filter).sort({ dateTime: 1 });

  // Add up the tickets of confirmed bookings per event, in one query.
  // seatsAvailable + ticketsSold = the event's total seats (for the seats-left bar).
  const sold = await Booking.aggregate([
    { $match: { event: { $in: events.map((e) => e._id) }, status: "confirmed" } },
    { $group: { _id: "$event", tickets: { $sum: "$tickets" } } },
  ]);
  const soldByEvent = new Map(sold.map((s) => [s._id.toString(), s.tickets]));

  return events.map((event) => ({
    ...toPublicEvent(event),
    ticketsSold: soldByEvent.get(event._id.toString()) || 0,
  }));
}

async function getById(id) {
  assertValidId(id);
  const event = await Event.findById(id);
  if (!event) {
    throw eventNotFound();
  }
  return toPublicEvent(event);
}

// PUT replaces the whole event with the (already validated) fields.
async function update(id, data) {
  assertValidId(id);
  const fields = pickEventFields(data);

  // Is this code used by a DIFFERENT event? ($ne = "not equal", so we skip this event itself)
  // Checked BEFORE writing, so a rejected update never changes anything.
  const taken = await Event.findOne({ eventCode: fields.eventCode, _id: { $ne: id } });
  if (taken) {
    throw new AppError(409, "EVENT_CODE_TAKEN", "Event code already exists");
  }

  // PUT sends the whole event, so no imageUrl means "no image": remove the old one.
  const changes = fields.imageUrl ? fields : { ...fields, $unset: { imageUrl: 1 } };
  const event = await Event.findByIdAndUpdate(
    id,
    changes,
    { returnDocument: "after", runValidators: true }, // return the updated version
  );
  if (!event) {
    throw eventNotFound();
  }
  return toPublicEvent(event);
}

// Named "remove" because "delete" is a reserved word in JavaScript.
async function remove(id) {
  assertValidId(id);

  // Don't delete an event people still hold tickets for.
  const hasBookings = await Booking.exists({ event: id, status: "confirmed" });
  if (hasBookings) {
    throw new AppError(
      409,
      "EVENT_HAS_BOOKINGS",
      "Cannot delete an event that has confirmed bookings",
    );
  }

  const event = await Event.findByIdAndDelete(id);
  if (!event) {
    throw eventNotFound();
  }
}

module.exports = { create, listUpcoming, getById, update, remove };
