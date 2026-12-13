// Tailwind class strings used on many pages, so the look stays consistent.
// Colours and fonts (paper, ink, muted, coral, category colours) are defined in index.css.
export const APP_NAME = "TicketBooth";

export const pageClass = "mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10";

// Small uppercase mono text for details, like the fine print on a ticket.
export const eyebrowClass = "font-mono text-[11px] font-medium tracking-[0.12em] text-muted uppercase";
// Condensed poster font: only for the featured event hero.
export const displayClass = "font-display leading-[0.95] tracking-tight uppercase";
// Page titles: bold, normal case.
export const headingClass = "text-3xl font-bold tracking-tight text-ink sm:text-4xl";

export const inputBase =
  "rounded-md border border-line bg-card px-3 py-2.5 text-ink placeholder:text-muted focus:border-coral-dark focus:ring-2 focus:ring-coral-dark/25 focus:outline-none";
export const inputClass = `${inputBase} w-full`;
export const labelClass = "mb-1.5 block text-sm font-medium text-ink";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";
// Solid coral.
export const buttonClass = `${buttonBase} bg-coral-dark text-white hover:bg-coral-darker disabled:hover:bg-coral-dark`;
// Outlined.
export const secondaryButtonClass = `${buttonBase} border border-ink/25 bg-card text-ink hover:border-ink hover:bg-paper-dark`;
// A text-only action in the accent colour, e.g. "Cancel booking".
export const dangerButtonClass = "text-sm font-semibold text-coral-dark underline underline-offset-4 hover:text-coral-darker";

// A warm white box with a hairline border.
export const panelClass = "rounded-lg border border-line bg-card";
export const cardClass = `${panelClass} p-6`;
