import { useEffect, useState } from "react";
import { api } from "../api";
import Alert from "../components/Alert";
import { formatDate, formatPrice } from "../format";
import { cardClass } from "../styles";
import { useToast } from "../ToastContext";

// Cancel is only offered for confirmed bookings whose event hasn't started.
// The backend checks the same rules (and the owner) again.
function canCancel(booking) {
  return booking.status === "confirmed" && booking.event && new Date(booking.event.dateTime) > new Date();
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

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">My bookings</h1>
      <Alert>{error}</Alert>
      {loading && <p className="text-slate-500">Loading...</p>}
      {!loading && bookings.length === 0 && <p className="text-slate-500">You have no bookings yet.</p>}

      {bookings.map((booking) => (
        <article key={booking.id} className={`${cardClass} flex flex-wrap items-center gap-4`}>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">{booking.event ? booking.event.name : "Event removed"}</h2>
            {booking.event && (
              <p className="text-sm text-slate-600">
                {booking.event.venue} · {formatDate(booking.event.dateTime)}
              </p>
            )}
            <p className="text-sm">
              {booking.tickets} ticket(s) · total {formatPrice(booking.totalPrice)} · booked{" "}
              {formatDate(booking.bookedAt)}
            </p>
          </div>
          <span
            className={`rounded-full px-2 py-0.5 text-xs capitalize ${
              booking.status === "confirmed" ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"
            }`}
          >
            {booking.status}
          </span>
          {canCancel(booking) && (
            <button
              onClick={() => handleCancel(booking)}
              className="rounded border border-red-300 px-3 py-1 text-sm text-red-700 hover:bg-red-50"
            >
              Cancel
            </button>
          )}
        </article>
      ))}
    </section>
  );
}
