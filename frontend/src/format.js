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
