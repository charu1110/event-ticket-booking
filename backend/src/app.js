const express = require('express');

// Builds the Express app. It does NOT connect to the database or listen on a port,
// so tests can import it and send requests with Supertest.
const app = express();

app.use(express.json());

module.exports = app;
