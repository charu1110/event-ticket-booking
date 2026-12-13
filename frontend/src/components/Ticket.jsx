import { dateParts, formatPrice, splitVenue } from "../format";
import { dangerButtonClass, eyebrowClass } from "../styles";
import CategoryTag from "./CategoryTag";
import EventImage from "./EventImage";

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
      <span className="absolute -top-2.5 left-0 h-5 w-5 rounded-full border border-line bg-paper" />
    </span>
  );
}

// Thin charcoal stripes that look like a barcode (decoration only).
const barcode = {
  backgroundImage:
    "repeating-linear-gradient(90deg, #2b2622 0 2px, transparent 2px 4px, #2b2622 4px 5px, transparent 5px 8px, #2b2622 8px 11px, transparent 11px 12px, #2b2622 12px 13px, transparent 13px 16px)",
};

function Field({ label, value }) {
  return (
    <div>
      <p className={eyebrowClass}>{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}

// One booking drawn as a ticket: photo | details | dashed tear line | stub with the booking code.
export default function Ticket({ booking, onCancel }) {
  const event = booking.event;
  const date = event ? dateParts(event.dateTime) : null;
  const venue = event ? splitVenue(event.venue) : null;
  const cancelled = booking.status === "cancelled";
  const faded = cancelled ? "opacity-50" : "";

  return (
    <article className="relative flex flex-col rounded-lg border border-line bg-card sm:flex-row">
      {event && (
        <div className={`h-28 overflow-hidden rounded-t-lg sm:h-auto sm:w-40 sm:shrink-0 sm:rounded-l-lg sm:rounded-tr-none ${faded}`}>
          <EventImage event={event} className="h-full w-full" />
        </div>
      )}

      <div className={`relative flex-1 p-5 ${faded}`}>
        <div className="flex items-center gap-3">
          {event && <CategoryTag category={event.category} />}
          <span className={eyebrowClass}>{statusText(booking)}</span>
        </div>
        <h2 className="mt-2 text-xl leading-snug font-bold text-ink">{event ? event.name : "Event removed"}</h2>
        {venue && (
          <p className="text-sm text-muted">
            {venue.place}
            {venue.city && ` · ${venue.city}`}
          </p>
        )}
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 sm:grid-cols-4">
          <Field label="Date" value={date ? `${date.weekday}, ${date.day} ${date.month.charAt(0)}${date.month.slice(1).toLowerCase()}` : "–"} />
          <Field label="Time" value={date ? date.time : "–"} />
          <Field label="Qty" value={booking.tickets} />
          <Field label="Total" value={formatPrice(booking.totalPrice)} />
        </div>
      </div>

      {/* The rubber-stamp look for cancelled tickets */}
      {cancelled && (
        <span
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-sm border-4 border-coral-dark px-4 py-1 font-mono text-2xl font-semibold tracking-[0.2em] text-coral-dark uppercase sm:text-3xl"
          aria-hidden="true"
        >
          Cancelled
        </span>
      )}

      {/* Perforated tear line: dashed, with a punched notch at each end */}
      <div className="relative border-t-2 border-dashed border-line sm:border-t-0 sm:border-l-2" aria-hidden="true">
        <Notch position="top" />
        <Notch position="bottom" />
      </div>

      <div className={`flex flex-row items-end justify-between gap-4 p-5 sm:w-48 sm:flex-col sm:items-start ${faded}`}>
        <div>
          <p className={eyebrowClass}>Booking</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-ink">{bookingCode(booking.id)}</p>
          <p className="mt-2 text-2xl font-bold text-ink">Admit {booking.tickets}</p>
        </div>
        <div className="w-36 shrink-0 sm:w-full">
          <div className="h-9" style={barcode} aria-hidden="true" />
          {canCancel(booking) && (
            <button onClick={() => onCancel(booking)} className={`${dangerButtonClass} mt-3 whitespace-nowrap`}>
              Cancel booking
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
