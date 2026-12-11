const requireAdmin = require("../../src/middleware/requireAdmin");
const AppError = require("../../src/utils/AppError");

describe("requireAdmin middleware", () => {
  it("rejects a normal user with 403", () => {
    const req = { user: { id: "u1", role: "user" } };
    const next = jest.fn();

    requireAdmin(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(403);
    expect(err.code).toBe("FORBIDDEN");
    expect(err.message).toBe("Admin access required");
  });

  it("lets an admin through", () => {
    const req = { user: { id: "a1", role: "admin" } };
    const next = jest.fn();

    requireAdmin(req, {}, next);

    expect(next).toHaveBeenCalledWith();
  });
});
