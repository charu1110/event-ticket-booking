// Colour and icon for each event category, used for chips, cards and tickets.
// Tailwind only keeps classes it can find written out in full, so every class is spelled out here.
export const CATEGORY_STYLES = {
  concert: {
    name: "Concert",
    label: "Concerts",
    icon: "🎸",
    gradient: "bg-linear-to-br from-fuchsia-500 via-pink-500 to-rose-500",
    chip: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200 hover:bg-fuchsia-100",
    chipActive: "bg-fuchsia-600 text-white ring-fuchsia-600 shadow-lg shadow-fuchsia-500/30",
    text: "text-fuchsia-700",
    soft: "bg-fuchsia-50",
  },
  conference: {
    name: "Conference",
    label: "Conferences",
    icon: "🎤",
    gradient: "bg-linear-to-br from-sky-500 via-blue-500 to-indigo-600",
    chip: "bg-sky-50 text-sky-700 ring-sky-200 hover:bg-sky-100",
    chipActive: "bg-sky-600 text-white ring-sky-600 shadow-lg shadow-sky-500/30",
    text: "text-sky-700",
    soft: "bg-sky-50",
  },
  sports: {
    name: "Sports",
    label: "Sports",
    icon: "🏆",
    gradient: "bg-linear-to-br from-emerald-500 via-green-500 to-teal-600",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100",
    chipActive: "bg-emerald-600 text-white ring-emerald-600 shadow-lg shadow-emerald-500/30",
    text: "text-emerald-700",
    soft: "bg-emerald-50",
  },
  theatre: {
    name: "Theatre",
    label: "Theatre",
    icon: "🎭",
    gradient: "bg-linear-to-br from-amber-400 via-orange-500 to-red-500",
    chip: "bg-amber-50 text-amber-700 ring-amber-200 hover:bg-amber-100",
    chipActive: "bg-amber-500 text-white ring-amber-500 shadow-lg shadow-amber-500/30",
    text: "text-amber-700",
    soft: "bg-amber-50",
  },
};

export const CATEGORIES = Object.keys(CATEGORY_STYLES);

export function categoryStyle(category) {
  return CATEGORY_STYLES[category] || CATEGORY_STYLES.concert;
}
