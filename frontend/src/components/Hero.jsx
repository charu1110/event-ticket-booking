import { useEffect, useState } from "react";
import { CATEGORIES, categoryStyle } from "../categories";
import { APP_NAME, buttonClass } from "../styles";

// The big dark banner at the top of the events page, with the search box and
// the category chips inside it. It only reports what the user picked (onSearch,
// onCategory); EventsPage does the loading.
export default function Hero({ query, category, onSearch, onCategory }) {
  const [text, setText] = useState(query);

  // When the search is cleared elsewhere (e.g. "Show all events"), empty the box too.
  useEffect(() => setText(query), [query]);

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(text.trim());
  }

  const chipBase =
    "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition active:scale-95";

  return (
    <section className="relative overflow-hidden bg-slate-950">
      {/* Background: a gradient plus two soft glows (no photos) */}
      <div className="absolute inset-0 bg-linear-to-br from-violet-950 via-slate-950 to-fuchsia-950" />
      <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-fuchsia-600/30 blur-3xl" />
      <div className="absolute -right-24 -bottom-40 h-112 w-md rounded-full bg-violet-600/30 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 py-14 text-center sm:px-6 sm:py-20">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-violet-100 ring-1 ring-white/15">
          🎟️ {APP_NAME}
        </span>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
          Your next live moment,{" "}
          <span className="bg-linear-to-r from-fuchsia-400 via-pink-300 to-amber-200 bg-clip-text text-transparent">
            one tap away.
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-violet-100/80 sm:text-lg">
          Concerts, conferences, sports and theatre across India. Find your seat and book it in seconds.
        </p>

        <form
          onSubmit={handleSubmit}
          role="search"
          className="mx-auto mt-10 flex max-w-2xl items-center gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-black/40"
        >
          <svg className="ml-3 h-5 w-5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
          </svg>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search events or venues, e.g. Mumbai"
            aria-label="Search events or venues"
            className="min-w-0 flex-1 bg-transparent py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button className={`${buttonClass} px-4 sm:px-6`}>Search</button>
        </form>

        <div className="mt-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter by category">
          <button
            onClick={() => onCategory("")}
            aria-pressed={category === ""}
            className={`${chipBase} ${
              category === "" ? "bg-white text-slate-900 ring-white" : "bg-white/10 text-white ring-white/20 hover:bg-white/20"
            }`}
          >
            ✨ All events
          </button>
          {CATEGORIES.map((c) => {
            const style = categoryStyle(c);
            const active = category === c;
            return (
              <button
                key={c}
                onClick={() => onCategory(active ? "" : c)} // click again to clear
                aria-pressed={active}
                className={`${chipBase} ${active ? style.chipActive : style.chip}`}
              >
                <span aria-hidden="true">{style.icon}</span> {style.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
