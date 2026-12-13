// Set before the app is loaded, because config/env.js reads it at require time.
process.env.JWT_SECRET = "test-secret";

// Its own test file, so the limiter starts from zero (each Jest file loads a fresh app).
const request = require("supertest");
const app = require("../../src/app");
const db = require("../setup/db");

beforeAll(db.connect);
afterAll(db.close);

const wrongLogin = () =>
  request(app).post("/api/auth/login").send({ email: "nobody@example.com", password: "wrong-password" });

describe("POST /api/auth/login rate limit", () => {
  it("allows 10 tries in 15 minutes, then answers 429 TOO_MANY_REQUESTS", async () => {
    for (let i = 1; i <= 10; i++) {
      const res = await wrongLogin();
      expect(res.status).toBe(401); // still a normal "wrong password" answer
    }

    const blocked = await wrongLogin();

    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      error: { code: "TOO_MANY_REQUESTS", message: "Too many login attempts. Please try again in 15 minutes." },
    });
  });

  it("only limits login, not the rest of the API", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
  });
});
