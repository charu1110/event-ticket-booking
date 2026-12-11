const User = require("../models/User");
const bcrypt = require("bcryptjs");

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
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashedPassword });
  return toPublicUser(user);
}

module.exports = { register };
