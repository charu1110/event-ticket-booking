import { APP_NAME, eyebrowClass } from "../styles";

// The frame around the login and register forms: a ticket with an "Admit one" stub
// and a dashed tear line (stub on the side, or on top on phones).
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col overflow-hidden rounded-lg border border-line bg-card md:flex-row">
      <div className="flex items-center justify-between gap-4 bg-concert-soft p-6 md:w-44 md:flex-col md:items-start md:justify-between">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-coral-dark" aria-hidden="true" />
          <span className="font-bold text-ink">{APP_NAME}</span>
        </span>
        <span className="text-2xl font-bold text-concert-ink md:rotate-180 md:text-3xl md:[writing-mode:vertical-rl]">Admit one</span>
        <span className={`${eyebrowClass} hidden md:block`}>No. 000001</span>
      </div>

      {/* Dashed tear line between the stub and the form */}
      <div className="border-t-2 border-dashed border-line md:border-t-0 md:border-l-2" aria-hidden="true" />

      <div className="flex-1 p-6 sm:p-10">
        <h1 className="text-3xl font-bold tracking-tight text-ink">{title}</h1>
        <p className="mt-1 text-muted">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
