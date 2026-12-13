require('dotenv').config({ quiet: true }); // quiet: no "injected env" log line

// All environment variables are read here, in one place.
const env = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  // Websites allowed to call this API from a browser (CORS), comma-separated.
  // Default: the Vite dev server.
  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};

module.exports = env;
