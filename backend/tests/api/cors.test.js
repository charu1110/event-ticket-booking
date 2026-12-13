// Set before the app is loaded, because config/env.js reads them at require time.
process.env.JWT_SECRET = "test-secret";
process.env.CLIENT_ORIGIN = "https://ticketbooth.example, https://www.ticketbooth.example";

const request = require("supertest");
const app = require("../../src/app");

describe("CORS allowlist from CLIENT_ORIGIN", () => {
  it("allows a listed origin", async () => {
    const res = await request(app).get("/api/health").set("Origin", "https://www.ticketbooth.example");

    expect(res.headers["access-control-allow-origin"]).toBe("https://www.ticketbooth.example");
  });

  it("gives no CORS permission to any other origin", async () => {
    const res = await request(app).get("/api/health").set("Origin", "https://evil.example");

    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("answers a browser's preflight for a listed origin, allowing the Authorization header", async () => {
    const res = await request(app)
      .options("/api/bookings")
      .set("Origin", "https://ticketbooth.example")
      .set("Access-Control-Request-Method", "POST")
      .set("Access-Control-Request-Headers", "authorization,content-type");

    expect(res.status).toBe(204);
    expect(res.headers["access-control-allow-origin"]).toBe("https://ticketbooth.example");
    expect(res.headers["access-control-allow-headers"]).toMatch(/authorization/i);
  });
});
