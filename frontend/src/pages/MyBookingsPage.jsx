import { useEffect, useState } from "react";
import { api } from "../api";
import { EmptyState, ListingSkeleton } from "../components/Placeholders";
import Ticket, { canCancel } from "../components/Ticket";
import { eyebrowClass, headingClass } from "../styles";
import { useToast } from "../ToastContext";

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

  const ticketCount = bookings.filter(canCancel).reduce((sum, b) => sum + b.tickets, 0);

  return (
    <section>
      <div className="border-b border-line pb-5">
        <h1 className={headingClass}>My bookings</h1>
        <p className="mt-1 text-muted">Your tickets, newest first.</p>
        {!loading && bookings.length > 0 && (
          <p className={`${eyebrowClass} mt-3`}>
            {bookings.length} {bookings.length === 1 ? "booking" : "bookings"} · {ticketCount} upcoming{" "}
            {ticketCount === 1 ? "ticket" : "tickets"}
          </p>
        )}
      </div>

      {loading && [1, 2, 3].map((n) => <ListingSkeleton key={n} />)}
      {error && (
        <div className="pt-6">
          <EmptyState title="We couldn't load your bookings" text={error} />
        </div>
      )}
      {!loading && !error && bookings.length === 0 && (
        <div className="pt-6">
          <EmptyState title="No tickets yet" text="When you book an event, its ticket shows up here." actionLabel="Browse events" actionTo="/" />
        </div>
      )}

      <div className="mt-6 space-y-5">
        {bookings.map((booking) => (
          <Ticket key={booking.id} booking={booking} onCancel={handleCancel} />
        ))}
      </div>
    </section>
  );
}
