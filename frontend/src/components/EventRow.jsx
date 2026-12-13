import { dateParts, formatPrice } from "../format";
import CategoryTag from "./CategoryTag";
import SeatsBar from "./SeatsBar";

// "Tagore Theatre, Chandigarh" → { place: "Tagore Theatre", city: "Chandigarh" }
export function splitVenue(venue) {
  const i = venue.lastIndexOf(",");
  if (i === -1) return { place: venue, city: "" };
  return { place: venue.slice(0, i).trim(), city: venue.slice(i + 1).trim() };
}

// One event as a row in a lineup: stacked date | name and venue | price, seats and booking.
// `children` is the booking form.
export default function EventRow({ event, children }) {
  const date = dateParts(event.dateTime);
  const { place, city } = splitVenue(event.venue);

  return (
    <article className="grid grid-cols-[4rem_1fr] gap-x-5 gap-y-5 border-b border-ink/15 py-8 md:grid-cols-[5.5rem_1fr_auto] md:gap-x-10">
      {/* 19 / DEC / SAT, like the date printed on a ticket */}
      <div className="border-r border-ink/15 pr-4 font-mono uppercase">
        <span className="block text-4xl leading-none font-semibold md:text-5xl">{date.day}</span>
        <span className="mt-2 block text-sm font-semibold tracking-[0.12em]">{date.month}</span>
        <span className="block text-sm tracking-[0.12em] text-ink/55">{date.weekday}</span>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <CategoryTag category={event.category} />
          <span className="font-mono text-xs tracking-[0.08em] text-ink/60 uppercase">
            {date.time} · {event.eventCode}
          </span>
        </div>
        <h2 className="mt-3 font-display text-3xl leading-[0.95] uppercase sm:text-4xl lg:text-5xl">{event.name}</h2>
        <p className="mt-3 text-ink/80">
          {place}
          {city && (
            <>
              <span className="mx-2 text-ink/30">/</span>
              <span className="font-mono text-xs font-semibold tracking-[0.14em] text-ink uppercase">{city}</span>
            </>
          )}
        </p>
      </div>

      <div className="col-span-2 flex flex-col gap-4 md:col-span-1 md:items-end md:text-right">
        <p className="font-mono text-2xl font-semibold">
          {formatPrice(event.ticketPrice)}
          <span className="ml-1 text-xs font-normal tracking-[0.1em] text-ink/55 uppercase">/ ticket</span>
        </p>
        <SeatsBar left={event.seatsAvailable} sold={event.ticketsSold ?? 0} />
        {children}
      </div>
    </article>
  );
}
