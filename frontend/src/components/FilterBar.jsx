import { useEffect, useState } from "react";
import { CATEGORIES, categoryStyle } from "../categories";
import { inputBase } from "../styles";

const chipBase = "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition";

// Search box and category chips. It sticks under the navbar (top-14 = the navbar's height)
// so the filters stay in reach while scrolling. It only reports choices; EventsPage loads the events.
export default function FilterBar({ query, category, onSearch, onCategory }) {
  const [text, setText] = useState(query);

  // When the search is cleared elsewhere (e.g. "Show all events"), empty the box too.
  useEffect(() => setText(query), [query]);

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(text.trim());
  }

  return (
    <div className="sticky top-14 z-30 border-b border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-4 py-2.5 sm:px-6 md:flex-row md:items-center md:gap-5">
        <form onSubmit={handleSubmit} role="search" className="relative w-full md:w-72">
          <svg className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
          </svg>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search events, venues, cities"
            aria-label="Search events, venues or cities"
            className={`${inputBase} w-full rounded-full py-2 pl-9`}
          />
        </form>

        {/* On phones the chips scroll sideways instead of wrapping */}
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0" role="group" aria-label="Filter by category">
          <button
            onClick={() => onCategory("")}
            aria-pressed={category === ""}
            className={`${chipBase} ${category === "" ? "bg-ink text-paper" : "border border-line bg-card text-ink hover:border-ink/40"}`}
          >
            All
          </button>
          {CATEGORIES.map((c) => {
            const style = categoryStyle(c);
            const active = category === c;
            return (
              <button
                key={c}
                onClick={() => onCategory(active ? "" : c)} // click again to clear
                aria-pressed={active}
                className={`${chipBase} ${active ? style.solid : `${style.soft} hover:brightness-95`}`}
              >
                {!active && <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />}
                {style.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
