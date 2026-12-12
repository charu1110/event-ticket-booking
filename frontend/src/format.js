// Small helpers so dates and prices look the same on every page.
export function formatDate(value) {
  return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function formatPrice(value) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export const CATEGORIES = ["concert", "conference", "sports", "theatre"];
