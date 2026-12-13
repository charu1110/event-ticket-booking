// Set before the app is loaded, because config/env.js reads it at require time.
process.env.JWT_SECRET = "test-secret";

const request = require("supertest");
const app = require("../../src/app");

describe("HTTP hardening", () => {
  it("sends safe headers (helmet) and hides that this is Express", async () => {
    const res = await request(app).get("/api/health");

    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBeDefined();
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("answers unknown routes with a JSON 404", async () => {
    const res = await request(app).get("/api/does-not-exist");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: "NOT_FOUND", message: "Route not found" } });
  });

  it("refuses a JSON body over the size limit with 413", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "x".repeat(20 * 1024), email: "big@example.com", password: "password123" });

    expect(res.status).toBe(413);
    expect(res.body).toEqual({ error: { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large" } });
  });

  it("answers broken JSON with 400 instead of a server error", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send('{"email": "a@b.com",'); // cut off half-way

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: { code: "INVALID_JSON", message: "Request body is not valid JSON" } });
  });
});
