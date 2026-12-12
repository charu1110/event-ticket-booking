import { useEffect, useState } from "react";
import { api } from "../api";
import Alert from "../components/Alert";
import BookingForm from "../components/BookingForm";
import EventCard from "../components/EventCard";
import { CATEGORIES } from "../categories";
import { buttonClass, inputBase } from "../styles";

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState(""); // what is typed in the box
  const [filters, setFilters] = useState({ q: "", category: "" }); // what we searched for
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Load events whenever the filters change. The backend does the searching.
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.category) params.set("category", filters.category);

    setLoading(true);
    api(`/events?${params}`)
      .then((data) => {
        setEvents(data.events);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filters]);

  // After a booking, lower that event's seats on screen (the backend already did it).
  function handleBooked(eventId, tickets) {
    setEvents((list) =>
      list.map((ev) => (ev.id === eventId ? { ...ev, seatsAvailable: ev.seatsAvailable - tickets } : ev)),
    );
  }

  function handleSearch(e) {
    e.preventDefault();
    setFilters({ ...filters, q: search.trim() });
  }

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">Upcoming events</h1>

      <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or venue"
          className={`${inputBase} w-full max-w-xs`}
        />
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className={`${inputBase} capitalize`}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button className={buttonClass}>Search</button>
      </form>

      <Alert>{error}</Alert>
      {loading && <p className="text-slate-500">Loading...</p>}
      {!loading && !error && events.length === 0 && (
        <p className="text-slate-500">No upcoming events match your search.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {events.map((event) => (
          <EventCard key={event.id} event={event}>
            <BookingForm event={event} onBooked={handleBooked} />
          </EventCard>
        ))}
      </div>
    </section>
  );
}
