import { Link } from "react-router-dom";
import { displayClass, secondaryButtonClass } from "../styles";

// Flat bars shown while data loads, in the same layout as a listing row.
const bar = "bg-paper-dark";

export function ListingSkeleton() {
  return (
    <div className="grid animate-pulse grid-cols-[4.5rem_1fr] gap-6 border-b border-ink/15 py-7 md:grid-cols-[6rem_1fr_14rem]" aria-hidden="true">
      <div className={`${bar} h-16`} />
      <div className="space-y-3">
        <div className={`${bar} h-3 w-24`} />
        <div className={`${bar} h-8 w-3/4`} />
        <div className={`${bar} h-3 w-1/3`} />
      </div>
      <div className={`${bar} hidden h-16 md:block`} />
    </div>
  );
}

// A plain message when there is nothing to show, with an optional button or link.
export function EmptyState({ title, text, actionLabel, actionTo, onAction }) {
  return (
    <div className="border-y border-ink py-16 text-center">
      <h3 className={`${displayClass} text-5xl sm:text-6xl`}>{title}</h3>
      <p className="mx-auto mt-4 max-w-md text-ink/70">{text}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className={`${secondaryButtonClass} mt-8`}>
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button onClick={onAction} className={`${secondaryButtonClass} mt-8`}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
