const User = require("../models/User");
const bcrypt = require("bcryptjs");
const AppError = require("../utils/AppError");
const jwt = require("jsonwebtoken");
const env = require("../config/env");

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

async function login({ email, password }) {
  // 1. find the user by email
  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  // 2. check the password
  const passwordOk = await bcrypt.compare(password, user.password);
  if (!passwordOk) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  // 3. create the token
  const token = jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: "1d" },
  );

  // 4. return token + public user (no password!)
  return { token, user: toPublicUser(user) };
}

module.exports = { register, login };
