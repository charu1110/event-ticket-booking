import { useEffect, useState } from "react";
import { CATEGORIES, categoryStyle } from "../categories";
import { displayClass, eyebrowClass } from "../styles";

const tabBase = "px-2 py-1 font-mono text-xs font-semibold tracking-[0.14em] uppercase transition";

// The top of the events page: a big poster heading, the search box and the category filter.
// It only reports what the user picked (onSearch, onCategory); EventsPage does the loading.
export default function EventsHeader({ query, category, count, onSearch, onCategory }) {
  const [text, setText] = useState(query);

  // When the search is cleared elsewhere (e.g. "Show all events"), empty the box too.
  useEffect(() => setText(query), [query]);

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(text.trim());
  }

  const tab = (value, label) => (
    <button
      key={value || "all"}
      onClick={() => onCategory(value)}
      aria-pressed={category === value}
      className={`${tabBase} ${category === value ? "bg-ink text-paper" : "text-ink/60 hover:text-ink"}`}
    >
      {label}
    </button>
  );

  return (
    <section className="border-b border-ink">
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-6 sm:px-8 lg:pt-14">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <p className={eyebrowClass}>Listings{count !== null && ` · ${count} upcoming`}</p>
            <h1 className={`${displayClass} mt-3 text-7xl sm:text-8xl lg:text-9xl`}>What's on</h1>
          </div>

          <form onSubmit={handleSubmit} role="search" className="flex w-full items-end border-b-2 border-ink md:w-96">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Search event, venue or city"
              aria-label="Search event, venue or city"
              className="min-w-0 flex-1 bg-transparent py-2 font-mono text-sm placeholder:text-ink/40 focus:outline-none"
            />
            <button className="py-2 pl-3 font-mono text-xs font-semibold tracking-[0.14em] uppercase hover:text-accent-ink">
              Search →
            </button>
          </form>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-2" role="group" aria-label="Filter by category">
          {tab("", "All")}
          {CATEGORIES.map((c) => tab(c, categoryStyle(c).label))}
        </div>
      </div>
    </section>
  );
}
