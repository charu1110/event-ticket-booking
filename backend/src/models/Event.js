const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    eventCode: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    venue: { type: String, required: true },
    category: {
      type: String,
      enum: ["concert", "conference", "sports", "theatre"],
      required: true,
    },
    dateTime: { type: Date, required: true },
    ticketPrice: { type: Number, required: true },
    seatsAvailable: { type: Number, required: true },
    imageUrl: { type: String }, // optional: an http(s) URL or a path like /events/x.webp
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
