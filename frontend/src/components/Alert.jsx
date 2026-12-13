// A message inside a form, e.g. "Invalid email or password".
// (Messages about actions, like a booking, are toasts instead.)
export default function Alert({ type = "error", children }) {
  if (!children) return null;
  const error = type === "error";
  return (
    <p
      role={error ? "alert" : "status"}
      className={`rounded-md border-l-4 px-3 py-2 text-sm ${
        error ? "border-coral-dark bg-concert-soft text-concert-ink" : "border-conference bg-conference-soft text-conference-ink"
      }`}
    >
      {children}
    </p>
  );
}
