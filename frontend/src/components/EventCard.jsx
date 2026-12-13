import { dateParts, formatPrice, splitVenue } from "../format";
import CategoryTag from "./CategoryTag";
import DateChip from "./DateChip";
import EventImage from "./EventImage";
import SeatsBar, { isSellingFast } from "./SeatsBar";

// One event in the grid: photo (4:3) with a date chip, then name, venue, seats, price and booking.
// `children` is the booking form.
export default function EventCard({ event, children }) {
  const sold = event.ticketsSold ?? 0;
  const { place, city } = splitVenue(event.venue);
  const sellingFast = isSellingFast(event.seatsAvailable, sold);

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-line bg-card transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-ink/10">
      <div className="relative">
        <EventImage event={event} className="aspect-[4/3]" zoomOnHover />
        <div className="absolute top-3 left-3">
          <DateChip value={event.dateTime} />
        </div>
        {sellingFast && <span className="absolute top-3 right-0 rounded-l-md bg-coral-dark px-3 py-1 text-xs font-semibold text-white">Selling fast</span>}
        {event.seatsAvailable === 0 && <span className="absolute top-3 right-0 rounded-l-md bg-ink px-3 py-1 text-xs font-semibold text-paper">Sold out</span>}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <CategoryTag category={event.category} />
          <span className="font-mono text-[11px] text-muted">{dateParts(event.dateTime).time}</span>
        </div>
        <div>
          <h3 className="text-lg leading-snug font-bold text-ink">{event.name}</h3>
          <p className="mt-0.5 text-sm text-muted">
            {place}
            {city && ` · ${city}`}
          </p>
        </div>
        <SeatsBar left={event.seatsAvailable} sold={sold} />
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
          <p>
            <span className="text-xl font-bold text-ink">{formatPrice(event.ticketPrice)}</span>
            <span className="text-xs text-muted"> / ticket</span>
          </p>
          {children}
        </div>
      </div>
    </article>
  );
}
