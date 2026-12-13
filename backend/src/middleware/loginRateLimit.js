const { rateLimit } = require("express-rate-limit");
const AppError = require("../utils/AppError");

// Slows down password guessing: each client (IP address) gets 10 login tries per 15 minutes.
// The counter lives in memory, which is fine for one server instance.
const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8", // tells clients how long to wait (RateLimit headers)
  legacyHeaders: false,
  // Use our usual { error: { code, message } } answer.
  handler: (req, res, next) => {
    next(new AppError(429, "TOO_MANY_REQUESTS", "Too many login attempts. Please try again in 15 minutes."));
  },
});

module.exports = loginRateLimit;
