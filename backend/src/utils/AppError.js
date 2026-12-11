// An error we throw on purpose, carrying the HTTP status and a short code
// the client can rely on (e.g. 409 + "EMAIL_TAKEN").
class AppError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

module.exports = AppError;
