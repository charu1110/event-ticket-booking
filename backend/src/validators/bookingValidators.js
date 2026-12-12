const { body } = require("express-validator");

const bookingRules = [
  body("eventId").isMongoId().withMessage("A valid event id is required"),
  body("tickets")
    .isInt({ min: 1 })
    .withMessage("tickets must be a whole number of at least 1")
    .toInt(), // turns "3" into 3
];

module.exports = { bookingRules };
