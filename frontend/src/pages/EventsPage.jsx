import { useEffect, useState } from "react";
import { api } from "../api";
import BookingForm from "../components/BookingForm";
import EventCard from "../components/EventCard";
import FilterBar from "../components/FilterBar";
import { CardSkeleton, EmptyState } from "../components/Placeholders";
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

  const filtered = filters.q || filters.category;
  const title = filters.category ? categoryStyle(filters.category).label : "Upcoming events";

  return (
    <>
      <FilterBar
        query={filters.q}
        category={filters.category}
        onSearch={(q) => setFilters({ ...filters, q })}
        onCategory={(category) => setFilters({ ...filters, category })}
      />

      <section className={pageClass}>
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
          {!loading && !error && (
            <p className="text-sm text-muted">
              {events.length} {events.length === 1 ? "event" : "events"}
              {filters.q && (
                <>
                  {" "}for “{filters.q}” ·{" "}
                  <button onClick={() => setFilters({ ...filters, q: "" })} className="font-semibold text-coral-dark underline underline-offset-4">
                    clear
                  </button>
                </>
              )}
            </p>
          )}
        </div>

        {error && <EmptyState title="We couldn't load events" text={error} actionLabel="Try again" onAction={() => setFilters({ ...filters })} />}
        {!loading && !error && events.length === 0 && (
          <EmptyState
            title="No events found"
            text={filtered ? "Nothing matches this search or category." : "There are no upcoming events yet."}
            actionLabel={filtered ? "Show all events" : undefined}
            onAction={() => setFilters({ q: "", category: "" })}
          />
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading && [1, 2, 3, 4, 5, 6].map((n) => <CardSkeleton key={n} />)}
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
