import { useEffect, useState } from "react";
import { api } from "../api";
import Alert from "../components/Alert";
import EventForm from "../components/EventForm";
import { formatDate, formatPrice } from "../format";
import { cardClass } from "../styles";

// Admin: create, edit and delete events.
// The list uses GET /api/events, so it shows upcoming events only.
export default function AdminPage() {
  const [events, setEvents] = useState([]);
  const [editing, setEditing] = useState(null); // the event being edited, or null
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function loadEvents() {
    return api("/events")
      .then((data) => setEvents(data.events))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadEvents();
  }, []);

  // Errors are thrown on to EventForm, which shows them next to the form.
  async function handleSave(fields) {
    setMessage("");
    if (editing) {
      await api(`/events/${editing.id}`, { method: "PUT", body: fields });
      setMessage(`Saved ${fields.name}.`);
      setEditing(null);
    } else {
      await api("/events", { method: "POST", body: fields });
      setMessage(`Created ${fields.name}.`);
    }
    await loadEvents();
  }

  async function handleDelete(event) {
    if (!window.confirm(`Delete ${event.name}? This cannot be undone.`)) return;
    setError("");
    setMessage("");
    try {
      await api(`/events/${event.id}`, { method: "DELETE" });
      setEvents((list) => list.filter((e) => e.id !== event.id));
      if (editing?.id === event.id) setEditing(null);
      setMessage(`Deleted ${event.name}.`);
    } catch (err) {
      setError(err.message); // e.g. "Cannot delete an event that has confirmed bookings"
    }
  }

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">Admin: events</h1>

      {/* key makes React start a fresh form when we switch between events */}
      <EventForm key={editing?.id || "new"} event={editing} onSave={handleSave} onCancel={() => setEditing(null)} />

      <Alert>{error}</Alert>
      <Alert type="success">{message}</Alert>

      <div className={`${cardClass} overflow-x-auto p-0`}>
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Name</th>
              <th className="p-3">Category</th>
              <th className="p-3">Date</th>
              <th className="p-3">Price</th>
              <th className="p-3">Seats</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id} className="border-b last:border-0">
                <td className="p-3 font-mono">{event.eventCode}</td>
                <td className="p-3">{event.name}</td>
                <td className="p-3 capitalize">{event.category}</td>
                <td className="p-3">{formatDate(event.dateTime)}</td>
                <td className="p-3">{formatPrice(event.ticketPrice)}</td>
                <td className="p-3">{event.seatsAvailable}</td>
                <td className="space-x-2 whitespace-nowrap p-3 text-right">
                  <button onClick={() => setEditing(event)} className="text-indigo-600 hover:underline">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(event)} className="text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr>
                <td colSpan={7} className="p-3 text-slate-500">
                  No upcoming events.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
