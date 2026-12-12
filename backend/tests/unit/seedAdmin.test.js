const bcrypt = require("bcryptjs");
const db = require("../setup/db");
const User = require("../../src/models/User");
const { seedAdmin } = require("../../src/scripts/seedAdmin");

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const ADMIN = { name: "Site Admin", email: "admin@example.com", password: "admin-pass-123" };

describe("seedAdmin", () => {
  it("creates an admin user with a hashed password", async () => {
    await seedAdmin(ADMIN);

    const saved = await User.findOne({ email: ADMIN.email });
    expect(saved.role).toBe("admin");
    expect(saved.password).not.toBe(ADMIN.password);
    expect(await bcrypt.compare(ADMIN.password, saved.password)).toBe(true);
  });

  it("can run twice without making a second admin", async () => {
    await seedAdmin(ADMIN);
    await seedAdmin(ADMIN);

    expect(await User.countDocuments({ email: ADMIN.email })).toBe(1);
  });

  it("turns an existing normal user with that email into an admin", async () => {
    await User.create({ name: "Old", email: ADMIN.email, password: "x", role: "user" });

    await seedAdmin(ADMIN);

    const saved = await User.findOne({ email: ADMIN.email });
    expect(saved.role).toBe("admin");
    expect(await bcrypt.compare(ADMIN.password, saved.password)).toBe(true);
  });

  it("refuses to run when a value is missing", async () => {
    await expect(seedAdmin({ ...ADMIN, password: "" })).rejects.toThrow(
      "ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set",
    );
    expect(await User.countDocuments()).toBe(0);
  });
});
