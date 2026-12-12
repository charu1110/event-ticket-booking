import { Link } from "react-router-dom";
import { buttonClass } from "../styles";

// Grey pulsing shapes shown while data loads, in the same layout as the real content.
const bar = "rounded-lg bg-slate-200";

export function EventCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-slate-200/80 bg-white" aria-hidden="true">
      <div className="h-36 bg-slate-200" />
      <div className="space-y-3 p-5 pt-8">
        <div className={`${bar} h-5 w-3/4`} />
        <div className={`${bar} h-4 w-1/2`} />
        <div className={`${bar} h-4 w-2/5`} />
        <div className={`${bar} mt-4 h-7 w-1/3`} />
        <div className={`${bar} h-2 w-full`} />
        <div className={`${bar} h-10 w-full`} />
      </div>
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div className="flex animate-pulse items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4" aria-hidden="true">
      <div className="h-16 w-16 shrink-0 rounded-xl bg-slate-200" />
      <div className="flex-1 space-y-2">
        <div className={`${bar} h-4 w-1/2`} />
        <div className={`${bar} h-3 w-1/3`} />
      </div>
      <div className={`${bar} hidden h-8 w-20 sm:block`} />
    </div>
  );
}

// A friendly message when there is nothing to show, with an optional button or link.
export function EmptyState({ icon, title, text, actionLabel, actionTo, onAction }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-linear-to-br from-violet-100 to-fuchsia-100 text-4xl">
        {icon}
      </div>
      <h3 className="mt-5 text-lg font-bold text-slate-900">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{text}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className={`${buttonClass} mt-6`}>
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button onClick={onAction} className={`${buttonClass} mt-6`}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
