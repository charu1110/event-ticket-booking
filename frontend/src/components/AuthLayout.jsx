import { CATEGORIES, categoryStyle } from "../categories";
import { APP_NAME } from "../styles";

// The frame around the login and register forms: a colourful brand panel on the
// left (hidden on small screens) and the form on the right.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/5 md:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-linear-to-br from-violet-700 via-fuchsia-600 to-rose-500 p-10 text-white md:flex md:flex-col">
        <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-amber-300/20 blur-3xl" />
        <p className="relative text-lg font-extrabold">🎟️ {APP_NAME}</p>
        <h2 className="relative mt-auto text-3xl leading-tight font-extrabold">
          Great seats for every kind of night out.
        </h2>
        <p className="relative mt-3 text-white/80">Book concerts, conferences, sports and theatre in a few taps.</p>
        <div className="relative mt-8 flex gap-3">
          {CATEGORIES.map((c) => (
            <span key={c} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl ring-1 ring-white/25 backdrop-blur" title={categoryStyle(c).label}>
              {categoryStyle(c).icon}
            </span>
          ))}
        </div>
      </div>

      <div className="p-8 sm:p-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
