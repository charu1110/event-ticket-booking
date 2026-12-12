// "Almost sold out": 20% or fewer of the seats left, or 5 or fewer.
export function isAlmostSoldOut(left, sold) {
  const total = left + sold;
  return left > 0 && (left <= 5 || left / total <= 0.2);
}

// A bar showing how many seats are left. total = seats left + tickets sold.
// Green when plenty are left, amber at half, red when almost sold out.
// compact: a shorter label ("1,497 / 1,500") for narrow places like the admin table.
export default function SeatsBar({ left, sold = 0, compact = false }) {
  const total = left + sold;
  // Round down, so 398 of 400 shows 99% (not 100%), but never 0% while seats are left.
  const percent = total === 0 ? 0 : Math.max(left > 0 ? 1 : 0, Math.floor((left / total) * 100));
  const soldOut = left === 0;
  const almost = isAlmostSoldOut(left, sold);

  const barColour = soldOut || almost ? "bg-red-500" : percent <= 50 ? "bg-amber-400" : "bg-emerald-500";
  const counts = compact
    ? `${left.toLocaleString("en-IN")} / ${total.toLocaleString("en-IN")}`
    : `${left.toLocaleString("en-IN")} of ${total.toLocaleString("en-IN")} seats left`;
  const label = soldOut ? "Sold out" : almost ? `Only ${left} left!` : counts;

  return (
    <div>
      <div className="flex items-center justify-between text-xs font-medium">
        <span className={soldOut || almost ? "text-red-600" : "text-slate-600"}>{label}</span>
        <span className="text-slate-400">{percent}%</span>
      </div>
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label="Seats left"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {/* The width changes with the data, so it is an inline style, not a Tailwind class. */}
        <div className={`h-full rounded-full transition-all duration-500 ${barColour}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
