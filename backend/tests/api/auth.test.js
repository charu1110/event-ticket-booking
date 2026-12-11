// Set before the app is loaded, because config/env.js reads it at require time.
process.env.JWT_SECRET = "test-secret";

const request = require("supertest");
const app = require("../../src/app");
const db = require("../setup/db");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../src/models/User");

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

  it("stores the password hashed , not as plain text", async () => {
    // register a user through api
    await request(app)
      .post("/api/auth/register")
      .send({ name: "charu", email: "demo@gmail.com", password: "123hello" });

    //read that user directly from the database
    const user = await User.findOne({ email: "demo@gmail.com" });

    expect(user.password).not.toBe("123hello");

    const matches = await bcrypt.compare("123hello", user.password);
    expect(matches).toBe(true);
  });

  it("ignores a role sent in the body, so nobody can register as admin", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...validUser, role: "admin" });

    expect(res.statusCode).toBe(201);
    expect(res.body.user.role).toBe("user");

    const user = await User.findOne({ email: validUser.email });
    expect(user.role).toBe("user");
  });

  it("returns 409 when the email is already registered", async () => {
    await request(app).post("/api/auth/register").send(validUser);

    const res = await request(app).post("/api/auth/register").send(validUser);

    expect(res.statusCode).toBe(409);
    expect(res.body).toEqual({
      error: { code: "EMAIL_TAKEN", message: "Email is already registered" },
    });

    const count = await User.countDocuments({ email: validUser.email });
    expect(count).toBe(1);
  });

  it.each([
    [
      "the email is not valid",
      { email: "not-an-email" },
      "A valid email is required",
    ],
    [
      "the password is shorter than 8 characters",
      { password: "short1" },
      "Password must be at least 8 characters",
    ],
    ["the name is missing", { name: "" }, "Name is required"],
  ])("returns 400 when %s", async (_case, override, message) => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...validUser, ...override });

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({
      error: { code: "VALIDATION_ERROR", message },
    });
    expect(await User.countDocuments()).toBe(0);
  });
});

describe("POST /api/auth/login", () => {
  it("returns a JWT token and the user when the details are correct", async () => {
    const registered = await request(app)
      .post("/api/auth/register")
      .send(validUser);
    const userId = registered.body.user.id;

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: validUser.email, password: validUser.password });

    expect(res.statusCode).toBe(200);
    expect(res.body.user).toEqual({
      id: userId,
      name: "Asha Verma",
      email: "asha@example.com",
      role: "user",
    });

    // The token must be signed with our secret and say who the user is.
    const payload = jwt.verify(res.body.token, "test-secret");
    expect(payload.sub).toBe(userId);
    expect(payload.role).toBe("user");
  });

  it("returns 401 when the password is wrong", async () => {
    await request(app).post("/api/auth/register").send(validUser);

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: validUser.email, password: "wrongpass123" });

    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      },
    });
    expect(res.body.token).toBeUndefined();
  });

  it("returns 401 with the same message when the email is not registered", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: "secret123" });

    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      },
    });
    expect(res.body.token).toBeUndefined();
  });

  it.each([
    ["the email is missing", { password: "secret123" }, "Email is required"],
    ["the password is missing", { email: "asha@example.com" }, "Password is required"],
  ])("returns 400 when %s", async (_case, body, message) => {
    const res = await request(app).post("/api/auth/login").send(body);

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({
      error: { code: "VALIDATION_ERROR", message },
    });
  });
});
