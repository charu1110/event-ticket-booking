const AppError = require("../utils/AppError");

// Which 409 to send when a MongoDB unique index rejects a duplicate,
// keyed by the field that was duplicated.
const DUPLICATE_KEY_ERRORS = {
  email: { code: "EMAIL_TAKEN", message: "Email is already registered" },
  eventCode: { code: "EVENT_CODE_TAKEN", message: "Event code already exists" },
};

// Express treats a middleware with 4 arguments as the error handler.
// Every error ends up here and is sent as { error: { code, message } }.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message },
    });
  }

  // MongoDB's unique index rejected a duplicate (safety net for two requests
  // arriving at the same moment, both passing the service's findOne check).
  if (err.code === 11000 && err.keyValue) {
    const field = Object.keys(err.keyValue)[0];
    const duplicate = DUPLICATE_KEY_ERRORS[field];
    if (duplicate) {
      return res.status(409).json({ error: duplicate });
    }
  }

  // Anything we did not expect: log it, but don't leak details to the client.
  console.error(err);
  return res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Something went wrong" },
  });
}

module.exports = errorHandler;
