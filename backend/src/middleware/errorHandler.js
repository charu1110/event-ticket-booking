const AppError = require("../utils/AppError");

// Express treats a middleware with 4 arguments as the error handler.
// Every error ends up here and is sent as { error: { code, message } }.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message },
    });
  }

  // MongoDB's unique index rejected a duplicate email (safety net for two
  // registrations arriving at the same moment).
  if (err.code === 11000 && err.keyValue && err.keyValue.email) {
    return res.status(409).json({
      error: { code: "EMAIL_TAKEN", message: "Email is already registered" },
    });
  }

  // Anything we did not expect: log it, but don't leak details to the client.
  console.error(err);
  return res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Something went wrong" },
  });
}

module.exports = errorHandler;
