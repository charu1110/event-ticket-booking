// A message box inside a form, e.g. "Invalid email or password".
// (Messages about actions, like a booking, are toasts instead.)
export default function Alert({ type = "error", children }) {
  if (!children) return null;
  const error = type === "error";
  return (
    <p
      role={error ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-medium ring-1 ${
        error ? "bg-red-50 text-red-700 ring-red-200" : "bg-emerald-50 text-emerald-700 ring-emerald-200"
      }`}
    >
      <span aria-hidden="true">{error ? "⚠️" : "✓"}</span>
      {children}
    </p>
  );
}
