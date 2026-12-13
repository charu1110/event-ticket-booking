import { APP_NAME, displayClass, eyebrowClass } from "../styles";

// The frame around the login and register forms: the form is printed on a ticket,
// with a dashed tear line and an "ADMIT ONE" stub (on the side, or on top on phones).
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col border border-ink md:flex-row">
      <div className="flex items-center justify-between gap-4 p-6 md:w-40 md:flex-col md:items-start md:justify-between">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 bg-accent" aria-hidden="true" />
          <span className="font-display text-xl leading-none uppercase">{APP_NAME}</span>
        </span>
        <span className={`${displayClass} text-3xl md:text-4xl md:[writing-mode:vertical-rl] md:rotate-180`}>Admit one</span>
        <span className={`${eyebrowClass} hidden md:block`}>No. 000001</span>
      </div>

      {/* Dashed tear line between the stub and the form */}
      <div className="border-t-2 border-dashed border-ink/40 md:border-t-0 md:border-l-2" aria-hidden="true" />

      <div className="flex-1 p-6 sm:p-10">
        <h1 className={`${displayClass} text-5xl sm:text-6xl`}>{title}</h1>
        <p className="mt-3 text-ink/70">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
