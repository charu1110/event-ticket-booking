const AppError = require("../utils/AppError");

// Runs after authenticate. Only lets admins continue.
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return next(new AppError(403, "FORBIDDEN", "Admin access required"));
  }
  next();
}

module.exports = requireAdmin;
