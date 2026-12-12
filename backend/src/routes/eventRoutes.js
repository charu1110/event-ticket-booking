const express = require("express");
const eventController = require("../controllers/eventController");
const authenticate = require("../middleware/authenticate");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();

router.post("/", authenticate, requireAdmin, eventController.create);

module.exports = router;
