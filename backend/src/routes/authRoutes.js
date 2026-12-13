const express = require("express");
const authController = require("../controllers/authController");
const { registerRules, loginRules } = require("../validators/authValidators");
const validate = require("../middleware/validate");
const loginRateLimit = require("../middleware/loginRateLimit");

const router = express.Router();

router.post("/register", registerRules, validate, authController.register);

// The rate limit runs first, so even badly formed tries count.
router.post("/login", loginRateLimit, loginRules, validate, authController.login);

module.exports = router;
