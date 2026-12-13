import { useEffect, useState } from "react";
import { api } from "../api";
import EventForm from "../components/EventForm";
import { EmptyState, ListingSkeleton } from "../components/Placeholders";
import SeatsBar, { isAlmostSoldOut } from "../components/SeatsBar";
import { categoryStyle } from "../categories";
import { formatDate, formatPrice } from "../format";
import { buttonClass, panelClass } from "../styles";
import { useToast } from "../ToastContext";

function Stat({ label, value, icon }) {
  return (
    <div className={`${panelClass} flex items-center gap-4 p-5`}>
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-violet-100 to-fuchsia-100 text-2xl">
        {icon}
      </span>
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="text-2xl font-extrabold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

// Admin: create, edit and delete events.
// The list uses GET /api/events, so it shows upcoming events only.
export default function AdminPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // the event being edited, or null
  const [error, setError] = useState("");
  const toast = useToast();

  function loadEvents() {
    return api("/events")
      .then((data) => setEvents(data.events))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadEvents();
  }, []);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(event) {
    setEditing(event);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" }); // the form is at the top
  }

  function closeForm() {
    setEditing(null);
    setFormOpen(false);
  }

  // Errors are thrown on to EventForm, which shows them next to the form.
  async function handleSave(fields) {
    if (editing) {
      await api(`/events/${editing.id}`, { method: "PUT", body: fields });
      toast.success(`Saved ${fields.name}.`);
    } else {
      await api("/events", { method: "POST", body: fields });
      toast.success(`Created ${fields.name}.`);
    }
    closeForm();
    await loadEvents();
  }

  async function handleDelete(event) {
    if (!window.confirm(`Delete ${event.name}? This cannot be undone.`)) return;
    try {
      await api(`/events/${event.id}`, { method: "DELETE" });
      setEvents((list) => list.filter((e) => e.id !== event.id));
      if (editing?.id === event.id) closeForm();
      toast.success(`Deleted ${event.name}.`);
    } catch (err) {
      toast.error(err.message); // e.g. "Cannot delete an event that has confirmed bookings"
    }
  }

  const ticketsSold = events.reduce((sum, e) => sum + (e.ticketsSold ?? 0), 0);
  const almostSoldOut = events.filter((e) => isAlmostSoldOut(e.seatsAvailable, e.ticketsSold ?? 0)).length;

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-violet-600">Admin</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Manage events</h1>
        </div>
        {!formOpen && (
          <button onClick={openCreate} className={buttonClass}>
            <span className="text-lg leading-none">+</span> New event
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon="📅" label="Upcoming events" value={loading ? "–" : events.length} />
        <Stat icon="🎟️" label="Tickets sold" value={loading ? "–" : ticketsSold.toLocaleString("en-IN")} />
        <Stat icon="🔥" label="Almost sold out" value={loading ? "–" : almostSoldOut} />
      </div>

      {/* key makes React start a fresh form when we switch between events */}
      {formOpen && <EventForm key={editing?.id || "new"} event={editing} onSave={handleSave} onCancel={closeForm} />}

      {loading && [1, 2, 3].map((n) => <ListingSkeleton key={n} />)}
      {error && <EmptyState icon="📡" title="We couldn't load events" text={error} />}
      {!loading && !error && events.length === 0 && (
        <EmptyState icon="🗓️" title="No upcoming events" text="Create the first one and it will show up for everyone." actionLabel="Create event" onAction={openCreate} />
      )}

      {!loading && events.length > 0 && (
        <div className={`${panelClass} overflow-hidden`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-3 py-3 sm:px-5">Event</th>
                <th className="hidden px-3 py-3 sm:px-5 md:table-cell">Date</th>
                <th className="hidden px-3 py-3 sm:px-5 sm:table-cell">Price</th>
                <th className="hidden w-48 px-3 py-3 sm:px-5 lg:table-cell">Seats</th>
                <th className="px-3 py-3 sm:px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((event) => {
                const style = categoryStyle(event.category);
                return (
                  <tr key={event.id} className={editing?.id === event.id ? "bg-violet-50/60" : "hover:bg-slate-50"}>
                    <td className="px-3 py-4 sm:px-5">
                      <div className="flex items-center gap-3">
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl ${style.gradient}`}>
                          {style.icon}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">{event.name}</p>
                          <p className="font-mono text-xs text-slate-500">{event.eventCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-3 py-4 sm:px-5 text-slate-600 md:table-cell">{formatDate(event.dateTime)}</td>
                    <td className="hidden px-3 py-4 sm:px-5 font-semibold text-slate-900 sm:table-cell">{formatPrice(event.ticketPrice)}</td>
                    <td className="hidden px-3 py-4 sm:px-5 lg:table-cell">
                      <SeatsBar left={event.seatsAvailable} sold={event.ticketsSold ?? 0} compact />
                    </td>
                    <td className="px-3 py-4 sm:px-5 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(event)} className="rounded-lg px-2 py-1.5 font-medium sm:px-3 text-violet-700 hover:bg-violet-50">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(event)} className="rounded-lg px-2 py-1.5 font-medium sm:px-3 text-red-600 hover:bg-red-50">
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
