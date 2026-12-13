// Small helpers so dates and prices look the same on every page.
export function formatDate(value) {
  return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

// Prices are in Indian rupees: 1499 → "₹1,499"
export function formatPrice(value) {
  return Number(value).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

// The pieces of a date badge: { month: "DEC", day: "19", weekday: "Sat", time: "8:30 pm" }
export function dateParts(value) {
  const date = new Date(value);
  return {
    month: date.toLocaleString("en-IN", { month: "short" }).toUpperCase(),
    day: String(date.getDate()),
    weekday: date.toLocaleString("en-IN", { weekday: "short" }),
    time: date.toLocaleString("en-IN", { hour: "numeric", minute: "2-digit" }),
  };
}

// "Tagore Theatre, Chandigarh" → { place: "Tagore Theatre", city: "Chandigarh" }
export function splitVenue(venue) {
  const i = venue.lastIndexOf(",");
  if (i === -1) return { place: venue, city: "" };
  return { place: venue.slice(0, i).trim(), city: venue.slice(i + 1).trim() };
}

// How long until an event, in whole days: "today", "tomorrow" or "in 7 days".
export function countdown(value) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = new Date(value);
  day.setHours(0, 0, 0, 0);
  const days = Math.round((day - today) / (24 * 60 * 60 * 1000));
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  return `in ${days} days`;
}
