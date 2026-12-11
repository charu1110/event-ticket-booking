const express = require("express");
const authController = require("../controllers/authController");
const { registerRules } = require("../validators/authValidators");
const validate = require("../middleware/validate");

const router = express.Router();

router.post("/register", registerRules, validate, authController.register);

router.post("/login", authController.login);

module.exports = router;
