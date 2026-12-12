import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { formatPrice } from "../format";
import { buttonClass, inputBase } from "../styles";
import { useToast } from "../ToastContext";

// The "book tickets" part of an event card.
// The backend checks everything again (seats, whole number, event not started);
// the checks here only give quicker feedback.
export default function BookingForm({ event, onBooked }) {
  const { user } = useAuth();
  const [tickets, setTickets] = useState(1);
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <p className="text-sm text-slate-600">
        <Link to="/login" className="text-indigo-600 hover:underline">Log in</Link> to book tickets.
      </p>
    );
  }
  if (event.seatsAvailable === 0) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { booking } = await api("/bookings", {
        method: "POST",
        body: { eventId: event.id, tickets: Number(tickets) },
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
    <form onSubmit={handleSubmit} className="mt-2 space-y-2 border-t pt-3">
      <div className="flex items-center gap-2">
        <label className="text-sm" htmlFor={`tickets-${event.id}`}>Tickets</label>
        <input
          id={`tickets-${event.id}`}
          type="number"
          min={1}
          max={event.seatsAvailable}
          step={1}
          value={tickets}
          onChange={(e) => setTickets(e.target.value)}
          className={`${inputBase} w-20`}
          required
        />
        <span className="whitespace-nowrap text-sm text-slate-600">
          Total: {formatPrice(event.ticketPrice * (Number(tickets) || 0))}
        </span>
        <button disabled={busy} className={`${buttonClass} ml-auto`}>
          {busy ? "Booking..." : "Book"}
        </button>
      </div>
    </form>
  );
}
