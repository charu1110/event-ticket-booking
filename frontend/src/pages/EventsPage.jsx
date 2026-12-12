import { useEffect, useState } from "react";
import { api } from "../api";
import BookingForm from "../components/BookingForm";
import EventCard from "../components/EventCard";
import Hero from "../components/Hero";
import { EmptyState, EventCardSkeleton } from "../components/Placeholders";
import { categoryStyle } from "../categories";
import { pageClass } from "../styles";

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState({ q: "", category: "" });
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

  // After a booking, update that event's seats on screen (the backend already did it).
  function handleBooked(eventId, tickets) {
    setEvents((list) =>
      list.map((ev) =>
        ev.id === eventId
          ? { ...ev, seatsAvailable: ev.seatsAvailable - tickets, ticketsSold: (ev.ticketsSold ?? 0) + tickets }
          : ev,
      ),
    );
  }

  const title = filters.category ? categoryStyle(filters.category).label : "Upcoming events";

  return (
    <>
      <Hero
        query={filters.q}
        category={filters.category}
        onSearch={(q) => setFilters({ ...filters, q })}
        onCategory={(category) => setFilters({ ...filters, category })}
      />

      <section className={pageClass}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
            {filters.q && (
              <p className="mt-1 text-sm text-slate-500">
                Results for “{filters.q}” ·{" "}
                <button onClick={() => setFilters({ ...filters, q: "" })} className="font-medium text-violet-600 hover:underline">
                  clear search
                </button>
              </p>
            )}
          </div>
          {!loading && !error && (
            <p className="text-sm text-slate-500">
              {events.length} {events.length === 1 ? "event" : "events"}
            </p>
          )}
        </div>

        {error && (
          <EmptyState icon="📡" title="We couldn't load events" text={error} actionLabel="Try again" onAction={() => setFilters({ ...filters })} />
        )}
        {!loading && !error && events.length === 0 && (
          <EmptyState
            icon="🔍"
            title="No events found"
            text={filters.q || filters.category ? "Nothing matches these filters. Try another search or category." : "There are no upcoming events yet. Check back soon!"}
            actionLabel={filters.q || filters.category ? "Show all events" : undefined}
            onAction={() => setFilters({ q: "", category: "" })}
          />
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading && [1, 2, 3, 4, 5, 6].map((n) => <EventCardSkeleton key={n} />)}
          {!loading &&
            events.map((event) => (
              <EventCard key={event.id} event={event}>
                <BookingForm event={event} onBooked={handleBooked} />
              </EventCard>
            ))}
        </div>
      </section>
    </>
  );
}
