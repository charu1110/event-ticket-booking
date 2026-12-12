// A small coloured message box for errors and success messages.
export default function Alert({ type = "error", children }) {
  if (!children) return null;
  const colours =
    type === "error"
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-green-200 bg-green-50 text-green-700";
  return <p className={`rounded border px-3 py-2 text-sm ${colours}`}>{children}</p>;
}
