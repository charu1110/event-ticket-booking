const jwt = require("jsonwebtoken");

// authenticate trusts the signed token only, so tests can make one for any role
// without creating a user in the database. The test file must set
// process.env.JWT_SECRET before loading the app.
function tokenFor(role, id = "000000000000000000000001") {
  return jwt.sign({ sub: id, role }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

module.exports = { tokenFor };
