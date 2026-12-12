import { categoryStyle } from "../categories";
import { dateParts, formatPrice } from "../format";
import SeatsBar, { isAlmostSoldOut } from "./SeatsBar";

// Shows one event. `children` is extra content at the bottom (the booking form).
export default function EventCard({ event, children }) {
  const style = categoryStyle(event.category);
  const date = dateParts(event.dateTime);
  const sold = event.ticketsSold ?? 0;
  const almost = isAlmostSoldOut(event.seatsAvailable, sold);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10">
      {/* Coloured top: the category gradient with its icon, instead of a photo */}
      <div className={`relative h-36 ${style.gradient}`}>
        {/* Clipped to the coloured area. The date badge must not be clipped, so it sits outside this box. */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <span className="absolute -right-3 -bottom-8 rotate-12 text-[7.5rem] leading-none opacity-30 transition duration-500 select-none group-hover:scale-110 group-hover:rotate-6">
            {style.icon}
          </span>
        </div>
        <span className="absolute top-4 left-4 inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/30 backdrop-blur">
          {style.icon} {style.name}
        </span>
        {almost && (
          <span className="absolute top-4 right-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-red-600 shadow">
            🔥 Almost sold out
          </span>
        )}

        {/* Big date badge, half over the coloured top */}
        <div className="absolute -bottom-8 left-5 w-16 overflow-hidden rounded-xl bg-white text-center shadow-lg ring-1 ring-slate-900/5">
          <div className={`py-0.5 text-[11px] font-bold tracking-wider text-white ${style.gradient}`}>{date.month}</div>
          <div className="pt-1 text-2xl leading-none font-extrabold text-slate-900">{date.day}</div>
          <div className="pb-1.5 text-[11px] font-medium text-slate-500">{date.weekday}</div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 pt-11">
        <h3 className="text-lg leading-snug font-bold text-slate-900">{event.name}</h3>

        <div className="space-y-1.5 text-sm text-slate-600">
          <p className="flex items-start gap-2">
            <svg className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            {event.venue}
          </p>
          <p className="flex items-center gap-2">
            <svg className="h-4 w-4 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path strokeLinecap="round" d="M12 7v5l3 2" />
            </svg>
            {date.weekday}, {date.day} {date.month.toLowerCase()} · {date.time}
          </p>
        </div>

        <p className="mt-auto pt-1">
          <span className="text-2xl font-extrabold text-slate-900">{formatPrice(event.ticketPrice)}</span>
          <span className="text-sm text-slate-500"> / ticket</span>
        </p>

        <SeatsBar left={event.seatsAvailable} sold={sold} />

        {children}
      </div>
    </article>
  );
}
