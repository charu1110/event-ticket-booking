import { dateParts, formatPrice } from "../format";
import { dangerButtonClass, eyebrowClass } from "../styles";
import CategoryTag from "./CategoryTag";
import { splitVenue } from "./EventRow";

// A short code to quote for a booking: the last 8 characters of its id, e.g. "#7F3A9C21".
export function bookingCode(id) {
  return `#${id.slice(-8).toUpperCase()}`;
}

function hasStarted(booking) {
  return new Date(booking.event.dateTime) <= new Date();
}

// Cancel is only offered for confirmed bookings whose event hasn't started.
// The backend checks the same rules (and the owner) again.
export function canCancel(booking) {
  return booking.status === "confirmed" && booking.event && !hasStarted(booking);
}

function statusText(booking) {
  if (booking.status === "cancelled") return "Cancelled";
  if (!booking.event) return "Event removed";
  if (hasStarted(booking)) return "Event started";
  return "Confirmed";
}

// A half-circle "bite" at the top or bottom of the tear line, like a punched ticket.
// The circle has the page colour, so it looks cut out; overflow-hidden keeps only the inner half.
function Notch({ position }) {
  return (
    <span className={`absolute left-1/2 hidden h-2.5 w-5 -translate-x-1/2 overflow-hidden sm:block ${position === "top" ? "-top-px" : "-bottom-px rotate-180"}`} aria-hidden="true">
      <span className="absolute -top-2.5 left-0 h-5 w-5 rounded-full border border-ink bg-paper" />
    </span>
  );
}

// Thin black stripes that look like a barcode (decoration only).
const barcode = {
  backgroundImage:
    "repeating-linear-gradient(90deg, #141414 0 2px, transparent 2px 4px, #141414 4px 5px, transparent 5px 8px, #141414 8px 11px, transparent 11px 12px, #141414 12px 13px, transparent 13px 16px)",
};

function Field({ label, value }) {
  return (
    <div>
      <p className={eyebrowClass}>{label}</p>
      <p className="mt-1 font-mono text-sm font-semibold uppercase">{value}</p>
    </div>
  );
}

// One booking drawn as a printed ticket: details | dashed tear line | stub with the booking code.
export default function Ticket({ booking, onCancel }) {
  const event = booking.event;
  const date = event ? dateParts(event.dateTime) : null;
  const venue = event ? splitVenue(event.venue) : null;
  const cancelled = booking.status === "cancelled";

  return (
    <article className="relative flex flex-col border border-ink sm:flex-row">
      <div className={`relative flex-1 p-6 ${cancelled ? "opacity-45" : ""}`}>
        <div className="flex items-center gap-3">
          {event && <CategoryTag category={event.category} />}
          <span className={eyebrowClass}>{statusText(booking)}</span>
        </div>
        <h2 className="mt-3 font-display text-3xl leading-[0.95] uppercase sm:text-4xl">{event ? event.name : "Event removed"}</h2>
        {venue && (
          <p className="mt-2 text-ink/80">
            {venue.place}
            {venue.city && (
              <>
                <span className="mx-2 text-ink/30">/</span>
                <span className="font-mono text-xs font-semibold tracking-[0.14em] uppercase">{venue.city}</span>
              </>
            )}
          </p>
        )}
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-ink/15 pt-4 sm:grid-cols-4">
          <Field label="Date" value={date ? `${date.day} ${date.month} ${date.weekday}` : "–"} />
          <Field label="Time" value={date ? date.time : "–"} />
          <Field label="Qty" value={booking.tickets} />
          <Field label="Total" value={formatPrice(booking.totalPrice)} />
        </div>
      </div>

      {/* The rubber-stamp look for cancelled tickets */}
      {cancelled && (
        <span
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 border-4 border-accent-ink px-4 py-1 font-display text-4xl tracking-[0.12em] text-accent-ink uppercase opacity-90 sm:left-[38%] sm:text-5xl"
          aria-hidden="true"
        >
          Cancelled
        </span>
      )}

      {/* Perforated tear line: dashed, with a punched notch at each end */}
      <div className="relative border-t-2 border-dashed border-ink/40 sm:border-t-0 sm:border-l-2" aria-hidden="true">
        <Notch position="top" />
        <Notch position="bottom" />
      </div>

      <div className={`flex flex-row items-end justify-between gap-4 p-6 sm:w-52 sm:flex-col sm:items-start ${cancelled ? "opacity-45" : ""}`}>
        <div>
          <p className={eyebrowClass}>Booking</p>
          <p className="mt-1 font-mono text-sm font-semibold">{bookingCode(booking.id)}</p>
          <p className="mt-3 font-display text-3xl leading-none uppercase">Admit {booking.tickets}</p>
        </div>
        <div className="w-24 sm:w-full">
          <div className="h-10" style={barcode} aria-hidden="true" />
          {canCancel(booking) && (
            <button onClick={() => onCancel(booking)} className={`${dangerButtonClass} mt-4`}>
              Cancel booking
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
