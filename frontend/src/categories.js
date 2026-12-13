// Each category gets a small, muted tag colour (the only place category colour is used).
// Tailwind only keeps classes it can find written out in full, so every class is spelled out here.
export const CATEGORY_STYLES = {
  concert: { name: "Concert", label: "Concerts", tag: "border-[#4f5d2f]/40 bg-[#e3e6d3] text-[#4f5d2f]" },
  conference: { name: "Conference", label: "Conferences", tag: "border-[#34495e]/40 bg-[#dde2e7] text-[#34495e]" },
  sports: { name: "Sports", label: "Sports", tag: "border-[#2f5d50]/40 bg-[#d7e4de] text-[#2f5d50]" },
  theatre: { name: "Theatre", label: "Theatre", tag: "border-[#7a5a14]/40 bg-[#eee3c8] text-[#7a5a14]" },
};

export const CATEGORIES = Object.keys(CATEGORY_STYLES);

export function categoryStyle(category) {
  return CATEGORY_STYLES[category] || CATEGORY_STYLES.concert;
}
