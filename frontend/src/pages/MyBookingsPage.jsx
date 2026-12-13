import { useEffect, useState } from "react";
import { api } from "../api";
import { EmptyState, ListingSkeleton } from "../components/Placeholders";
import { categoryStyle } from "../categories";
import { dateParts, formatDate, formatPrice } from "../format";
import { dangerButtonClass } from "../styles";
import { useToast } from "../ToastContext";

function hasStarted(booking) {
  return new Date(booking.event.dateTime) <= new Date();
}

// Cancel is only offered for confirmed bookings whose event hasn't started.
// The backend checks the same rules (and the owner) again.
function canCancel(booking) {
  return booking.status === "confirmed" && booking.event && !hasStarted(booking);
}

// The coloured pill on the right of a ticket.
function StatusPill({ booking }) {
  let text = "Confirmed";
  let colour = "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (booking.status === "cancelled") {
    text = "Cancelled";
    colour = "bg-slate-100 text-slate-500 ring-slate-200";
  } else if (!booking.event) {
    text = "Event removed";
    colour = "bg-slate-100 text-slate-500 ring-slate-200";
  } else if (hasStarted(booking)) {
    text = "Event started";
    colour = "bg-amber-50 text-amber-700 ring-amber-200";
  }
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${colour}`}>{text}</span>;
}

// One booking, drawn like a paper ticket: a coloured stub with the date, then the details.
function Ticket({ booking, onCancel }) {
  const style = categoryStyle(booking.event?.category);
  const date = booking.event ? dateParts(booking.event.dateTime) : null;
  const cancelled = booking.status === "cancelled";

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition sm:flex-row ${
        cancelled ? "opacity-60 grayscale" : "hover:shadow-md"
      }`}
    >
      <div className={`relative flex items-center gap-4 p-4 text-white sm:w-32 sm:flex-col sm:justify-center sm:gap-1 ${style.gradient}`}>
        <span className="text-3xl" aria-hidden="true">{style.icon}</span>
        {date && (
          <div className="sm:text-center">
            <p className="text-xs font-bold tracking-wider opacity-90">{date.month}</p>
            <p className="text-2xl leading-none font-extrabold">{date.day}</p>
          </div>
        )}
      </div>

      {/* Dashed tear-off line between the stub and the details */}
      <div className="hidden border-l-2 border-dashed border-slate-200 sm:block" />

      <div className="flex flex-1 flex-col gap-3 p-5 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-slate-900">{booking.event ? booking.event.name : "Event removed"}</h2>
          {booking.event && (
            <p className="mt-0.5 text-sm text-slate-600">
              {booking.event.venue} · {date.weekday} {date.time}
            </p>
          )}
          <p className="mt-2 text-sm text-slate-500">
            <span className="font-semibold text-slate-800">{booking.tickets} ticket{booking.tickets === 1 ? "" : "s"}</span> ·{" "}
            <span className="font-semibold text-slate-800">{formatPrice(booking.totalPrice)}</span> · booked {formatDate(booking.bookedAt)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusPill booking={booking} />
          {canCancel(booking) && (
            <button onClick={() => onCancel(booking)} className={dangerButtonClass}>
              Cancel
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    api("/bookings/me")
      .then((data) => setBookings(data.bookings))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleCancel(booking) {
    if (!window.confirm(`Cancel ${booking.tickets} ticket(s) for ${booking.event.name}?`)) return;
    try {
      const data = await api(`/bookings/${booking.id}/cancel`, { method: "PATCH" });
      // Show the new status from the server, keep the event details we already have.
      setBookings((list) =>
        list.map((b) => (b.id === booking.id ? { ...b, status: data.booking.status } : b)),
      );
      toast.success(`Cancelled. ${booking.tickets} ticket(s) for ${booking.event.name} are released.`);
    } catch (err) {
      toast.error(err.message); // e.g. "This event has already started"
    }
  }

  const upcoming = bookings.filter(canCancel);
  const ticketCount = upcoming.reduce((sum, b) => sum + b.tickets, 0);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">My bookings</h1>
          <p className="mt-1 text-slate-500">Your tickets, newest first.</p>
        </div>
        {!loading && bookings.length > 0 && (
          <div className="flex gap-3">
            <div className="rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200/80">
              <p className="text-xs font-medium text-slate-500">Upcoming tickets</p>
              <p className="text-xl font-extrabold text-slate-900">{ticketCount}</p>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200/80">
              <p className="text-xs font-medium text-slate-500">Bookings</p>
              <p className="text-xl font-extrabold text-slate-900">{bookings.length}</p>
            </div>
          </div>
        )}
      </div>

      {loading && [1, 2, 3].map((n) => <ListingSkeleton key={n} />)}
      {error && <EmptyState icon="📡" title="We couldn't load your bookings" text={error} />}
      {!loading && !error && bookings.length === 0 && (
        <EmptyState
          icon="🎫"
          title="No bookings yet"
          text="When you book tickets, they show up here. Find something you'll love!"
          actionLabel="Browse events"
          actionTo="/"
        />
      )}

      <div className="space-y-4">
        {bookings.map((booking) => (
          <Ticket key={booking.id} booking={booking} onCancel={handleCancel} />
        ))}
      </div>
    </section>
  );
}
