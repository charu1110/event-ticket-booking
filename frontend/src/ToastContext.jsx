import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const ToastContext = createContext(null);
let nextId = 1;

// Small pop-up messages in the corner: toast.success("Saved.") or toast.error("...").
// An optional link turns the message into a shortcut, e.g. { to: "/my-bookings", label: "See My Bookings" }.
// Each one closes by itself after 5 seconds, or with its × button.
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (type, message, link) => {
      const id = nextId++;
      setToasts((list) => [...list, { id, type, message, link }]);
      setTimeout(() => remove(id), 5000);
    },
    [remove],
  );

  // useMemo: pages get the same `toast` object on every render.
  const toast = useMemo(
    () => ({
      success: (msg, link) => show("success", msg, link),
      error: (msg) => show("error", msg),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onClose={() => remove(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function Toast({ toast, onClose }) {
  const success = toast.type === "success";
  return (
    <div
      role={success ? "status" : "alert"}
      className={`pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 rounded-lg border-l-4 bg-ink p-4 text-paper shadow-lg ${
        success ? "border-conference" : "border-coral"
      }`}
    >
      <div className="flex-1 text-sm leading-snug">
        <p>{toast.message}</p>
        {toast.link && (
          <Link to={toast.link.to} onClick={onClose} className="mt-1 inline-block font-semibold text-paper underline underline-offset-4 hover:text-coral">
            {toast.link.label} →
          </Link>
        )}
      </div>
      <button onClick={onClose} className="text-paper/70 hover:text-paper" aria-label="Dismiss">
        ×
      </button>
    </div>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
