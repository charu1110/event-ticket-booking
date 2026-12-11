const request = require("supertest");
const app = require("../../src/app");
const db = require("../setup/db");

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const validUser = {
  name: "Asha Verma",
  email: "asha@example.com",
  password: "secret123",
};

describe("POST /api/auth/register", () => {
  it("creates a user with role 'user' and does not return the password", async () => {
    const res = await request(app).post("/api/auth/register").send(validUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: "Asha Verma",
      email: "asha@example.com",
      role: "user",
    });
    expect(res.body.user.password).toBeUndefined();
  });
});
