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
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
