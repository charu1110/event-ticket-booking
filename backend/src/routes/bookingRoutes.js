const express = require("express");
const bookingController = require("../controllers/bookingController");
const authenticate = require("../middleware/authenticate");

const router = express.Router();

// authenticate gives us req.user, so we know who is booking.
router.post("/", authenticate, bookingController.create);

module.exports = router;
