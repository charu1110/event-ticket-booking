const jwt = require("jsonwebtoken");
const env = require("../config/env");
const AppError = require("../utils/AppError");

// Expects "Authorization: Bearer <token>". On success sets req.user = { id, role }.
// We trust the signed token only (no database lookup on each request).
function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(new AppError(401, "UNAUTHORIZED", "Authentication required"));
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    return next(new AppError(401, "UNAUTHORIZED", "Invalid or expired token"));
  }

  req.user = { id: payload.sub, role: payload.role };
  next();
}

module.exports = authenticate;
