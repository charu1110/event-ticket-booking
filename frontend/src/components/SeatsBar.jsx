// "Almost gone": 20% or fewer of the seats left, or 5 or fewer.
export function isAlmostSoldOut(left, sold) {
  const total = left + sold;
  return left > 0 && (left <= 5 || left / total <= 0.2);
}

// "Selling fast" ribbon: under 25% of the seats left.
export function isSellingFast(left, sold) {
  const total = left + sold;
  return left > 0 && total > 0 && left / total < 0.25;
}

// Seats left as small text ("38 / 200 left") over a thin bar.
// total = seats left + tickets sold. The bar turns coral when almost gone.
// compact: a narrower version for the admin table.
export default function SeatsBar({ left, sold = 0, compact = false }) {
  const total = left + sold;
  const percent = total === 0 ? 0 : Math.max(left > 0 ? 1 : 0, Math.floor((left / total) * 100));
  const soldOut = left === 0;
  const almost = isAlmostSoldOut(left, sold);

  return (
    <div className={compact ? "w-40" : "w-full"}>
      <div className="flex justify-between gap-3 font-mono text-[11px] text-muted">
        <span>
          {left.toLocaleString("en-IN")} / {total.toLocaleString("en-IN")} left
        </span>
        {almost && <span className="font-semibold text-coral-dark">Almost gone</span>}
        {soldOut && <span className="font-semibold text-coral-dark">Sold out</span>}
      </div>
      <div
        className="mt-1.5 h-1 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-label="Seats left"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {/* The width changes with the data, so it is an inline style, not a Tailwind class. */}
        <div className={`h-full rounded-full ${almost || soldOut ? "bg-coral" : "bg-ink/70"}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
