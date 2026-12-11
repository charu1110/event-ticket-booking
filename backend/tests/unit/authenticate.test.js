// Set before the middleware is loaded, because config/env.js reads it at require time.
process.env.JWT_SECRET = "test-secret";

const jwt = require("jsonwebtoken");
const authenticate = require("../../src/middleware/authenticate");
const AppError = require("../../src/utils/AppError");

// Build a fake request with an optional Authorization header.
function fakeRequest(authorization) {
  return { headers: authorization ? { authorization } : {} };
}

function expectUnauthorized(next, message) {
  expect(next).toHaveBeenCalledTimes(1);
  const err = next.mock.calls[0][0];
  expect(err).toBeInstanceOf(AppError);
  expect(err.statusCode).toBe(401);
  expect(err.code).toBe("UNAUTHORIZED");
  expect(err.message).toBe(message);
}

describe("authenticate middleware", () => {
  it("rejects a request with no Authorization header", () => {
    const next = jest.fn();
    authenticate(fakeRequest(), {}, next);
    expectUnauthorized(next, "Authentication required");
  });

  it("rejects a header that is not a Bearer token", () => {
    const next = jest.fn();
    authenticate(fakeRequest("Basic abc123"), {}, next);
    expectUnauthorized(next, "Authentication required");
  });

  it("rejects a token signed with a different secret", () => {
    const token = jwt.sign({ sub: "u1", role: "user" }, "some-other-secret");
    const next = jest.fn();
    authenticate(fakeRequest(`Bearer ${token}`), {}, next);
    expectUnauthorized(next, "Invalid or expired token");
  });

  it("rejects an expired token", () => {
    const expiredAt = Math.floor(Date.now() / 1000) - 60;
    const token = jwt.sign({ sub: "u1", role: "user", exp: expiredAt }, "test-secret");
    const next = jest.fn();
    authenticate(fakeRequest(`Bearer ${token}`), {}, next);
    expectUnauthorized(next, "Invalid or expired token");
  });

  it("sets req.user from a valid token and calls next with no error", () => {
    const token = jwt.sign({ sub: "u1", role: "admin" }, "test-secret");
    const req = fakeRequest(`Bearer ${token}`);
    const next = jest.fn();

    authenticate(req, {}, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({ id: "u1", role: "admin" });
  });
});
