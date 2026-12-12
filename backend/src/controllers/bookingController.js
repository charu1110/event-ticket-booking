const bookingService = require("../services/bookingService");

async function create(req, res) {
  const booking = await bookingService.create({
    userId: req.user.id, // from the token, never from the body
    eventId: req.body.eventId,
    tickets: req.body.tickets,
  });
  res.status(201).json({ booking });
}

async function listMine(req, res) {
  const bookings = await bookingService.listMine(req.user.id);
  res.status(200).json({ bookings });
}

async function cancel(req, res) {
  const booking = await bookingService.cancel({
    bookingId: req.params.id,
    userId: req.user.id,
  });
  res.status(200).json({ booking });
}

module.exports = { create, listMine, cancel };
