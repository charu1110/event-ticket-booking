const express = require("express");
const authRoutes = require("./routes/authRoutes");
const errorHandler = require("./middleware/errorHandler");

// Builds the Express app. It does NOT connect to the database or listen on a port,
// so tests can import it and send requests with Supertest.
const app = express();

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);

// Must be registered last, after all routes.
app.use(errorHandler);

module.exports = app;
