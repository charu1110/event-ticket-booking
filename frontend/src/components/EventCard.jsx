import { formatDate, formatPrice } from "../format";
import { cardClass } from "../styles";

// Shows one event. `children` is extra content at the bottom (e.g. the booking form).
export default function EventCard({ event, children }) {
  return (
    <article className={`${cardClass} flex flex-col gap-2`}>
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-semibold">{event.name}</h2>
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs capitalize text-indigo-700">
          {event.category}
        </span>
      </div>
      <p className="text-sm text-slate-600">{event.venue}</p>
      <p className="text-sm">{formatDate(event.dateTime)}</p>
      <div className="flex justify-between text-sm">
        <span>
          <strong>{formatPrice(event.ticketPrice)}</strong> per ticket
        </span>
        <span className={event.seatsAvailable === 0 ? "text-red-600" : "text-slate-600"}>
          {event.seatsAvailable === 0 ? "Sold out" : `${event.seatsAvailable} seats left`}
        </span>
      </div>
      {children}
    </article>
  );
}
