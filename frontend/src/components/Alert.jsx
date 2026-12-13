// A message inside a form, e.g. "Invalid email or password".
// (Messages about actions, like a booking, are toasts instead.)
export default function Alert({ type = "error", children }) {
  if (!children) return null;
  const error = type === "error";
  return (
    <p
      role={error ? "alert" : "status"}
      className={`border-l-2 px-3 py-2 text-sm ${
        error ? "border-accent-ink bg-accent/10 text-accent-ink" : "border-ink bg-ink/5 text-ink"
      }`}
    >
      {children}
    </p>
  );
}
