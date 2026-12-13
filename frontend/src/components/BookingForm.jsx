import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { formatPrice } from "../format";
import { buttonClass, secondaryButtonClass } from "../styles";
import { useToast } from "../ToastContext";

const stepButton = "w-8 text-base text-ink transition hover:bg-paper-dark disabled:opacity-30 disabled:hover:bg-transparent";

// A − / + ticket counter and a Book button.
// The backend checks everything again (seats, whole number, event not started);
// the checks here only give quicker feedback.
// cta: the button text (default "Book"); the total is added when more than one ticket is chosen.
export default function BookingForm({ event, onBooked, cta = "Book" }) {
  const { user } = useAuth();
  const toast = useToast();
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <Link to="/login" className={`${secondaryButtonClass} px-3 py-2`}>
        Log in to book
      </Link>
    );
  }
  if (event.seatsAvailable === 0) {
    return <span className="text-sm font-semibold text-muted">Sold out</span>;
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
      const tickets = booking.tickets === 1 ? "1 ticket" : `${booking.tickets} tickets`;
      toast.success(`🎟 Ticket booked: ${tickets} for ${event.name}, ${formatPrice(booking.totalPrice)}.`, {
        to: "/my-bookings",
        label: "See My Bookings",
      });
      onBooked(event.id, booking.tickets);
      setTickets(1);
    } catch (err) {
      toast.error(err.message); // e.g. "Not enough seats available"
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-stretch gap-2">
      <div className="flex overflow-hidden rounded-md border border-line bg-card">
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
          className="w-9 [appearance:textfield] border-x border-line bg-transparent text-center text-sm font-semibold focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
          required
        />
        <button type="button" onClick={() => setTickets(Math.min(max, count + 1))} disabled={count >= max} className={stepButton} aria-label="One ticket more">
          +
        </button>
      </div>
      <button disabled={busy || count < 1 || count > max} className={`${buttonClass} px-4 py-2 whitespace-nowrap`}>
        {busy ? "Booking..." : count > 1 ? `${cta} · ${formatPrice(event.ticketPrice * count)}` : cta}
      </button>
    </form>
  );
}
