const bcrypt = require("bcryptjs");
const env = require("../config/env"); // also loads .env
const { connectDB, disconnectDB } = require("../config/db");
const User = require("../models/User");

// The only way to get an admin: run `npm run seed`.
// Creates the admin, or turns an existing account with that email into one.
// Safe to run more than once.
async function seedAdmin({ name, email, password }) {
  if (!name || !email || !password) {
    throw new Error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set");
  }
  const hashed = await bcrypt.hash(password, 10);
  await User.findOneAndUpdate(
    { email },
    { name, email, password: hashed, role: "admin" },
    { upsert: true, runValidators: true },
  );
}

// Runs only when started from the command line, not when a test requires this file.
if (require.main === module) {
  (async () => {
    try {
      await connectDB(env.mongoUri);
      await seedAdmin({
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      });
      console.log(`Admin ready: ${process.env.ADMIN_EMAIL}`); // never log the password
    } catch (err) {
      console.error("Seeding failed:", err.message);
      process.exitCode = 1;
    } finally {
      await disconnectDB();
    }
  })();
}

module.exports = { seedAdmin };
