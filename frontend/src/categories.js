// Warm colours per category: concerts coral, conferences teal, sports saffron, theatre wine.
// Tailwind only keeps classes it can find written out in full, so every class is spelled out here.
export const CATEGORY_STYLES = {
  concert: {
    name: "Concert",
    label: "Concerts",
    solid: "bg-concert text-white", // fallback image block, active chip
    soft: "bg-concert-soft text-concert-ink", // tags
    tint: "bg-concert", // colour laid over photos
    dot: "bg-concert",
  },
  conference: {
    name: "Conference",
    label: "Conferences",
    solid: "bg-conference text-white",
    soft: "bg-conference-soft text-conference-ink",
    tint: "bg-conference",
    dot: "bg-conference",
  },
  sports: {
    name: "Sports",
    label: "Sports",
    solid: "bg-sports text-ink", // saffron is light, so dark text
    soft: "bg-sports-soft text-sports-ink",
    tint: "bg-sports",
    dot: "bg-sports",
  },
  theatre: {
    name: "Theatre",
    label: "Theatre",
    solid: "bg-theatre text-white",
    soft: "bg-theatre-soft text-theatre-ink",
    tint: "bg-theatre",
    dot: "bg-theatre",
  },
};

export const CATEGORIES = Object.keys(CATEGORY_STYLES);

export function categoryStyle(category) {
  return CATEGORY_STYLES[category] || CATEGORY_STYLES.concert;
}
