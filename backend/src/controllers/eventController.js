const eventService = require("../services/eventService");

async function create(req, res) {
  const event = await eventService.create(req.body);
  res.status(201).json({ event });
}

async function list(req, res) {
  const events = await eventService.listUpcoming();
  res.status(200).json({ events });
}

module.exports = { create, list };
