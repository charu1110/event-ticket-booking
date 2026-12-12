const express = require("express");
const eventController = require("../controllers/eventController");
const authenticate = require("../middleware/authenticate");
const requireAdmin = require("../middleware/requireAdmin");
const { eventRules, searchRules } = require("../validators/eventValidators");
const validate = require("../middleware/validate");

const router = express.Router();

// Public: anyone can see and search upcoming events.
router.get("/", searchRules, validate, eventController.list);

router.get("/:id", eventController.getById);
// Guards first (401/403), then input checks (400), then the controller.
router.post(
  "/",
  authenticate,
  requireAdmin,
  eventRules,
  validate,
  eventController.create,
);

router.put(
  "/:id",
  authenticate,
  requireAdmin,
  eventRules,
  validate,
  eventController.update,
);

router.delete("/:id", authenticate, requireAdmin, eventController.remove);

module.exports = router;
