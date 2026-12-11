const { validationResult } = require("express-validator");
const AppError = require("../utils/AppError");

// Runs after the validation rules. If any rule failed, stop here with a 400
// using the first error's message; otherwise continue to the controller.
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new AppError(400, "VALIDATION_ERROR", errors.array()[0].msg));
  }
  next();
}

module.exports = validate;
