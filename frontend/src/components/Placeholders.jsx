import { Link } from "react-router-dom";
import { secondaryButtonClass } from "../styles";

// Flat bars shown while data loads, in the same shape as the real content.
const bar = "rounded bg-paper-dark";

export function CardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-lg border border-line bg-card" aria-hidden="true">
      <div className="aspect-[4/3] bg-paper-dark" />
      <div className="space-y-3 p-4">
        <div className={`${bar} h-4 w-3/4`} />
        <div className={`${bar} h-3 w-1/2`} />
        <div className={`${bar} h-1.5 w-full`} />
        <div className={`${bar} h-9 w-full`} />
      </div>
    </div>
  );
}

export function ListingSkeleton() {
  return (
    <div className="flex animate-pulse gap-4 rounded-lg border border-line bg-card p-4" aria-hidden="true">
      <div className="h-20 w-24 shrink-0 rounded bg-paper-dark" />
      <div className="flex-1 space-y-3">
        <div className={`${bar} h-4 w-1/2`} />
        <div className={`${bar} h-3 w-1/3`} />
      </div>
    </div>
  );
}

// A friendly message when there is nothing to show, with an optional button or link.
export function EmptyState({ title, text, actionLabel, actionTo, onAction }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-card px-6 py-12 text-center">
      <h3 className="text-xl font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-muted">{text}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className={`${secondaryButtonClass} mt-6`}>
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button onClick={onAction} className={`${secondaryButtonClass} mt-6`}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
