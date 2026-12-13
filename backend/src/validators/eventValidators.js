const { body, query } = require("express-validator");

const CATEGORIES = ["concert", "conference", "sports", "theatre"];

// An image is either a full http(s) URL or a path on this site like "/events/rock.webp".
// "//host/x" is refused: browsers read it as another website.
function isImageUrl(value) {
  if (typeof value !== "string") return false;
  if (/^\/(?!\/)\S*$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false; // not a URL at all
  }
}

// Used for both create (POST) and update (PUT), since PUT sends the whole event.
const eventRules = [
  body("eventCode").trim().notEmpty().withMessage("Event code is required"),
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("venue").trim().notEmpty().withMessage("Venue is required"),
  body("category")
    .isIn(CATEGORIES)
    .withMessage(`Category must be one of: ${CATEGORIES.join(", ")}`),
  body("dateTime")
    .isISO8601()
    .withMessage("Date and time must be a valid date")
    .bail() // stop here if it's not a date, so we don't also check "future"
    .custom((value) => new Date(value) > new Date())
    .withMessage("Date and time must be in the future"),
  body("ticketPrice")
    .isFloat({ min: 0 })
    .withMessage("Ticket price must be a number of 0 or more"),
  body("imageUrl")
    .optional({ values: "falsy" }) // leaving it empty means "no image"
    .custom(isImageUrl)
    .withMessage("Image URL must be an http(s) URL or a path starting with /"),
  body("seatsAvailable")
    .isInt({ min: 0 })
    .withMessage("Seats available must be a whole number of 0 or more"),
];

// Search filters on GET /api/events. All are optional.
const searchRules = [
  query("q").optional().isString().withMessage("Search text must be a single value"),
  query("category")
    .optional()
    .isIn(CATEGORIES)
    .withMessage(`Category must be one of: ${CATEGORIES.join(", ")}`),
  query("from").optional().isISO8601().withMessage("From must be a valid date"),
  query("to").optional().isISO8601().withMessage("To must be a valid date"),
];

module.exports = { eventRules, searchRules, CATEGORIES };
