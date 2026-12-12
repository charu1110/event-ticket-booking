// Tailwind class strings used on many pages, so everything looks the same.
export const APP_NAME = "TicketBooth";

export const pageClass = "mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12";

export const inputBase =
  "rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 focus:outline-none";
export const inputClass = `${inputBase} w-full`;
export const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

export const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 font-semibold text-white shadow-lg shadow-violet-500/25 transition hover:brightness-110 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60";
export const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-medium text-slate-700 shadow-sm transition hover:bg-slate-50";
export const dangerButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50";

// A white card. panelClass has no padding, for cards with a coloured top or a table.
export const panelClass = "rounded-2xl border border-slate-200/80 bg-white shadow-sm";
export const cardClass = `${panelClass} p-5`;
