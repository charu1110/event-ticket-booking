const express = require("express");
const bookingController = require("../controllers/bookingController");
const authenticate = require("../middleware/authenticate");
const validate = require("../middleware/validate");
const { bookingRules } = require("../validators/bookingValidators");

const router = express.Router();

// authenticate gives us req.user (who is booking); then the input is checked.
router.post(
  "/",
  authenticate,
  bookingRules,
  validate,
  bookingController.create,
);

router.get("/me", authenticate, bookingController.listMine);
router.patch("/:id/cancel", authenticate, bookingController.cancel);

module.exports = router;
