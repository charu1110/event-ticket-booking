import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { formatPrice } from "../format";
import { buttonClass, secondaryButtonClass } from "../styles";
import { useToast } from "../ToastContext";

const stepButton =
  "flex h-10 w-10 items-center justify-center text-lg font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent";

// The "book tickets" part of an event card: a − / + ticket counter and a Book button.
// The backend checks everything again (seats, whole number, event not started);
// the checks here only give quicker feedback.
export default function BookingForm({ event, onBooked }) {
  const { user } = useAuth();
  const toast = useToast();
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <Link to="/login" className={`${secondaryButtonClass} mt-1 w-full`}>
        Log in to book
      </Link>
    );
  }
  if (event.seatsAvailable === 0) {
    return (
      <button disabled className={`${secondaryButtonClass} mt-1 w-full cursor-not-allowed opacity-60`}>
        Sold out
      </button>
    );
  }

  const count = Number(tickets) || 0;
  const max = event.seatsAvailable;

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { booking } = await api("/bookings", {
        method: "POST",
        body: { eventId: event.id, tickets: count },
      });
      toast.success(`Booked ${booking.tickets} ticket(s) for ${event.name}, total ${formatPrice(booking.totalPrice)}.`);
      onBooked(event.id, booking.tickets);
      setTickets(1);
    } catch (err) {
      toast.error(err.message); // e.g. "Not enough seats available"
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-1 flex items-center gap-3 border-t border-slate-100 pt-4">
      <div className="flex items-center overflow-hidden rounded-xl border border-slate-200">
        <button type="button" onClick={() => setTickets(Math.max(1, count - 1))} disabled={count <= 1} className={stepButton} aria-label="One ticket less">
          −
        </button>
        <input
          type="number"
          min={1}
          max={max}
          step={1}
          value={tickets}
          onChange={(e) => setTickets(e.target.value)}
          aria-label={`Tickets for ${event.name}`}
          className="h-10 w-10 [appearance:textfield] border-x border-slate-200 text-center font-semibold text-slate-900 focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
          required
        />
        <button type="button" onClick={() => setTickets(Math.min(max, count + 1))} disabled={count >= max} className={stepButton} aria-label="One ticket more">
          +
        </button>
      </div>
      <button disabled={busy || count < 1 || count > max} className={`${buttonClass} flex-1 px-3 text-sm whitespace-nowrap`}>
        {busy ? "Booking..." : `Book · ${formatPrice(event.ticketPrice * count)}`}
      </button>
    </form>
  );
}
