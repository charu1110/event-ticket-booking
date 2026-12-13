import { countdown, dateParts, formatPrice, splitVenue } from "../format";
import { displayClass, eyebrowClass } from "../styles";
import CategoryTag from "./CategoryTag";
import EventImage from "./EventImage";
import SeatsBar from "./SeatsBar";

// The biggest show in the next 30 days that still has seats (falls back to the soonest one).
export function pickFeatured(events) {
  const open = events.filter((e) => e.seatsAvailable > 0);
  const soon = open.filter((e) => new Date(e.dateTime) - new Date() <= 30 * 24 * 60 * 60 * 1000);
  const total = (e) => e.seatsAvailable + (e.ticketsSold ?? 0);
  const biggest = [...soon].sort((a, b) => total(b) - total(a))[0];
  return biggest || open[0] || null;
}

// The hero at the top of the events page: a large photo (60%) and the details beside it.
// `children` is the booking form.
export default function FeaturedEvent({ event, children }) {
  const date = dateParts(event.dateTime);
  const { place, city } = splitVenue(event.venue);

  return (
    <section className="border-b border-line" aria-labelledby="featured-title">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 md:grid-cols-5 md:gap-10 lg:py-8">
        <div className="relative md:col-span-3">
          <EventImage event={event} className="aspect-[16/10] rounded-lg md:aspect-auto md:h-full md:min-h-80" />
          <span className="absolute top-3 left-3 rounded-md bg-card px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.12em] text-coral-dark uppercase">
            Featured
          </span>
        </div>

        <div className="flex flex-col justify-center md:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryTag category={event.category} />
            <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-paper">{countdown(event.dateTime)}</span>
          </div>
          <h2 id="featured-title" className={`${displayClass} mt-4 text-5xl text-ink sm:text-6xl`}>
            {event.name}
          </h2>
          <p className="mt-4 font-semibold text-ink">
            {date.weekday}, {date.day} {date.month.charAt(0) + date.month.slice(1).toLowerCase()} · {date.time}
          </p>
          <p className="text-muted">
            {place}
            {city && ` · ${city}`}
          </p>

          <div className="mt-5 space-y-4 border-t border-line pt-5">
            <div className="flex items-baseline justify-between gap-4">
              <p>
                <span className="text-3xl font-bold text-ink">{formatPrice(event.ticketPrice)}</span>
                <span className="text-sm text-muted"> / ticket</span>
              </p>
              <p className={eyebrowClass}>{event.eventCode}</p>
            </div>
            <SeatsBar left={event.seatsAvailable} sold={event.ticketsSold ?? 0} />
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
