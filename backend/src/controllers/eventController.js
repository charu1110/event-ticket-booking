const eventService = require("../services/eventService");

async function create(req, res) {
  const event = await eventService.create(req.body);
  res.status(201).json({ event });
}

async function list(req, res) {
  const events = await eventService.listUpcoming(req.query);
  res.status(200).json({ events });
}

async function getById(req, res) {
  const event = await eventService.getById(req.params.id);
  res.status(200).json({ event });
}

async function update(req, res) {
  const event = await eventService.update(req.params.id, req.body);
  res.status(200).json({ event });
}

async function remove(req, res) {
  await eventService.remove(req.params.id);
  res.status(204).end(); // 204 = success, nothing to send back
}

module.exports = { create, list, getById, update, remove };
