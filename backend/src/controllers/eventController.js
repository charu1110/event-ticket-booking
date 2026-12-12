const eventService = require("../services/eventService");

async function create(req, res) {
  const event = await eventService.create(req.body);
  res.status(201).json({ event });
}

module.exports = { create };
