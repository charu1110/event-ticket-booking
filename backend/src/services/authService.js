const User = require("../models/User");
const bcrypt = require("bcryptjs");
const AppError = require("../utils/AppError");

// Only these fields are ever sent back to the client (never the password).
function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function register({ name, email, password }) {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError(409, "EMAIL_TAKEN", "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashedPassword });
  return toPublicUser(user);
}

module.exports = { register };
