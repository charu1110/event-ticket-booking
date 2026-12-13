import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { formatPrice } from "../format";
import { buttonClass, secondaryButtonClass } from "../styles";
import { useToast } from "../ToastContext";

const stepButton = "w-9 font-mono text-base text-ink transition hover:bg-ink hover:text-paper disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-ink";

// The "book tickets" part of a listing row: a − / + ticket counter and a Book button.
// The backend checks everything again (seats, whole number, event not started);
// the checks here only give quicker feedback.
export default function BookingForm({ event, onBooked }) {
  const { user } = useAuth();
  const toast = useToast();
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <Link to="/login" className={`${secondaryButtonClass} py-2.5`}>
        Log in to book
      </Link>
    );
  }
  if (event.seatsAvailable === 0) {
    return (
      <span className="inline-block border-2 border-accent-ink px-3 py-1.5 font-mono text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Sold out
      </span>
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
    <form onSubmit={handleSubmit} className="flex w-full items-stretch gap-2 md:w-auto">
      <div className="flex border border-ink">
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
          className="w-10 [appearance:textfield] border-x border-ink bg-transparent text-center font-mono text-sm font-semibold focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
          required
        />
        <button type="button" onClick={() => setTickets(Math.min(max, count + 1))} disabled={count >= max} className={stepButton} aria-label="One ticket more">
          +
        </button>
      </div>
      <button disabled={busy || count < 1 || count > max} className={`${buttonClass} flex-1 py-2.5 whitespace-nowrap md:flex-none`}>
        {busy ? "Booking..." : `Book ${formatPrice(event.ticketPrice * count)}`}
      </button>
    </form>
  );
}
