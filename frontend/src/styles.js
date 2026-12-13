// Tailwind class strings used on many pages, so the printed-ticket look stays consistent.
// Colours and fonts (paper, ink, accent, font-display, font-mono) are defined in index.css.
export const APP_NAME = "TicketBooth";

export const pageClass = "mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 lg:py-14";

// Small uppercase mono text, like the fine print on a ticket.
export const eyebrowClass = "font-mono text-[11px] font-medium tracking-[0.16em] text-ink/60 uppercase";
// Big condensed poster headings.
export const displayClass = "font-display leading-[0.92] tracking-tight uppercase";

export const inputBase =
  "border border-ink/30 bg-transparent px-3 py-2.5 text-ink placeholder:text-ink/40 focus:border-ink focus:ring-1 focus:ring-ink focus:outline-none";
export const inputClass = `${inputBase} w-full`;
export const labelClass = `${eyebrowClass} mb-1.5 block`;

const buttonBase =
  "inline-flex items-center justify-center gap-2 px-5 py-3 font-mono text-xs font-semibold tracking-[0.14em] uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-40";
// Solid ink; turns signal orange on hover.
export const buttonClass = `${buttonBase} bg-ink text-paper hover:bg-accent hover:text-ink disabled:hover:bg-ink disabled:hover:text-paper`;
// Outlined.
export const secondaryButtonClass = `${buttonBase} border border-ink text-ink hover:bg-ink hover:text-paper`;
// A text-only action in the accent colour, e.g. "Cancel booking".
export const dangerButtonClass =
  "font-mono text-xs font-semibold tracking-[0.14em] text-accent-ink uppercase underline decoration-1 underline-offset-4 hover:decoration-2";

// A box with a hairline border. No rounded corners, no shadow.
export const panelClass = "border border-ink/20";
export const cardClass = `${panelClass} p-6`;
