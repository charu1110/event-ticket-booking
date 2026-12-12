require('dotenv').config({ quiet: true }); // quiet: no "injected env" log line

// All environment variables are read here, in one place.
const env = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
};

module.exports = env;
