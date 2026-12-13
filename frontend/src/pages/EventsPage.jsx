import { useEffect, useState } from "react";
import { api } from "../api";
import BookingForm from "../components/BookingForm";
import EventRow from "../components/EventRow";
import EventsHeader from "../components/EventsHeader";
import { EmptyState, ListingSkeleton } from "../components/Placeholders";
import { eyebrowClass } from "../styles";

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

  return (
    <>
      <EventsHeader
        query={filters.q}
        category={filters.category}
        count={loading || error ? null : events.length}
        onSearch={(q) => setFilters({ ...filters, q })}
        onCategory={(category) => setFilters({ ...filters, category })}
      />

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-8">
        {filters.q && (
          <p className={`${eyebrowClass} pt-6`}>
            Results for “{filters.q}” ·{" "}
            <button onClick={() => setFilters({ ...filters, q: "" })} className="text-ink underline underline-offset-4 hover:text-accent-ink">
              Clear
            </button>
          </p>
        )}

        {error && (
          <div className="pt-10">
            <EmptyState title="Can't load events" text={error} actionLabel="Try again" onAction={() => setFilters({ ...filters })} />
          </div>
        )}
        {!loading && !error && events.length === 0 && (
          <div className="pt-10">
            <EmptyState
              title="Nothing on"
              text={filtered ? "No upcoming events match this search or category." : "There are no upcoming events yet."}
              actionLabel={filtered ? "Show all events" : undefined}
              onAction={() => setFilters({ q: "", category: "" })}
            />
          </div>
        )}

        <div>
          {loading && [1, 2, 3, 4].map((n) => <ListingSkeleton key={n} />)}
          {!loading &&
            events.map((event) => (
              <EventRow key={event.id} event={event}>
                <BookingForm event={event} onBooked={handleBooked} />
              </EventRow>
            ))}
        </div>
      </section>
    </>
  );
}
