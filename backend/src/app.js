const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const env = require("./config/env");
const AppError = require("./utils/AppError");
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const errorHandler = require("./middleware/errorHandler");

// Builds the Express app. It does NOT connect to the database or listen on a port,
// so tests can import it and send requests with Supertest.
const app = express();

// On Render the app sits behind one proxy; trust it so req.ip is the real client
// (the login rate limit counts per client IP).
app.set("trust proxy", 1);

app.use(helmet()); // safe HTTP headers; also removes "X-Powered-By: Express"
// Only the listed websites may call the API from a browser; others get no CORS headers.
app.use(cors({ origin: env.clientOrigins }));
app.use(express.json({ limit: "10kb" })); // our requests are tiny; bigger bodies get a 413

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);

// No route matched: answer in the same JSON error format as everything else.
app.use((req, res, next) => {
  next(new AppError(404, "NOT_FOUND", "Route not found"));
});

// Must be registered last, after all routes.
app.use(errorHandler);

module.exports = app;
