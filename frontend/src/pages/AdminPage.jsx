import { useEffect, useState } from "react";
import { api } from "../api";
import CategoryTag from "../components/CategoryTag";
import EventForm from "../components/EventForm";
import { EmptyState, ListingSkeleton } from "../components/Placeholders";
import SeatsBar, { isAlmostSoldOut } from "../components/SeatsBar";
import { dateParts, formatPrice } from "../format";
import { buttonClass, displayClass, eyebrowClass } from "../styles";
import { useToast } from "../ToastContext";

const th = "px-3 py-3 text-left font-mono text-[11px] font-medium tracking-[0.14em] text-ink/60 uppercase first:pl-0 last:pr-0";
const td = "px-3 py-5 align-top first:pl-0 last:pr-0";
const textAction = "font-mono text-xs font-semibold tracking-[0.14em] uppercase underline-offset-4 hover:underline";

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
  const almostGone = events.filter((e) => isAlmostSoldOut(e.seatsAvailable, e.ticketsSold ?? 0)).length;

  return (
    <section className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ink pb-6">
        <div>
          <p className={eyebrowClass}>Admin</p>
          <h1 className={`${displayClass} mt-3 text-6xl sm:text-7xl`}>Manage events</h1>
          {!loading && !error && (
            <p className={`${eyebrowClass} mt-4 text-ink`}>
              {events.length} upcoming · {ticketsSold.toLocaleString("en-IN")} tickets sold ·{" "}
              <span className={almostGone ? "text-accent-ink" : ""}>{almostGone} almost gone</span>
            </p>
          )}
        </div>
        {!formOpen && (
          <button onClick={openCreate} className={buttonClass}>
            + New event
          </button>
        )}
      </div>

      {/* key makes React start a fresh form when we switch between events */}
      {formOpen && <EventForm key={editing?.id || "new"} event={editing} onSave={handleSave} onCancel={closeForm} />}

      {loading && [1, 2, 3].map((n) => <ListingSkeleton key={n} />)}
      {error && <EmptyState title="Can't load events" text={error} />}
      {!loading && !error && events.length === 0 && (
        <EmptyState title="Nothing on" text="Create the first event and it shows up for everyone." actionLabel="Create event" onAction={openCreate} />
      )}

      {!loading && events.length > 0 && (
        <table className="w-full">
          <thead className="border-b border-ink">
            <tr>
              <th className={th}>Event</th>
              <th className={`${th} hidden md:table-cell`}>Date</th>
              <th className={`${th} hidden sm:table-cell`}>Price</th>
              <th className={`${th} hidden lg:table-cell`}>Seats</th>
              <th className={`${th} text-right`}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/15">
            {events.map((event) => {
              const date = dateParts(event.dateTime);
              return (
                <tr key={event.id} className={editing?.id === event.id ? "bg-paper-dark" : ""}>
                  <td className={td}>
                    <CategoryTag category={event.category} />
                    <p className="mt-2 font-display text-xl leading-tight uppercase sm:text-2xl">{event.name}</p>
                    <p className="mt-1 font-mono text-xs text-ink/60">{event.eventCode}</p>
                  </td>
                  <td className={`${td} hidden font-mono text-sm uppercase md:table-cell`}>
                    {date.day} {date.month} {date.weekday}
                    <span className="block text-ink/60">{date.time}</span>
                  </td>
                  <td className={`${td} hidden font-mono text-sm font-semibold sm:table-cell`}>{formatPrice(event.ticketPrice)}</td>
                  <td className={`${td} hidden lg:table-cell`}>
                    <SeatsBar left={event.seatsAvailable} sold={event.ticketsSold ?? 0} compact />
                  </td>
                  <td className={`${td} text-right whitespace-nowrap`}>
                    <button onClick={() => openEdit(event)} className={`${textAction} text-ink`}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(event)} className={`${textAction} ml-4 text-accent-ink`}>
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
