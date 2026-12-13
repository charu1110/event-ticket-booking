import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);
let nextId = 1;

// Small pop-up messages in the corner: toast.success("Booked!") or toast.error("...").
// Each one closes by itself after 4 seconds, or with its × button.
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (type, message) => {
      const id = nextId++;
      setToasts((list) => [...list, { id, type, message }]);
      setTimeout(() => remove(id), 4000);
    },
    [remove],
  );

  // useMemo: pages get the same `toast` object on every render.
  const toast = useMemo(
    () => ({ success: (msg) => show("success", msg), error: (msg) => show("error", msg) }),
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
      className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 bg-ink p-4 text-paper"
    >
      <span
        className={`shrink-0 px-1.5 py-1 font-mono text-[10px] leading-none font-semibold tracking-[0.16em] text-ink uppercase ${
          success ? "bg-paper" : "bg-accent"
        }`}
      >
        {success ? "Done" : "Error"}
      </span>
      <p className="flex-1 text-sm leading-snug">{toast.message}</p>
      <button onClick={onClose} className="font-mono text-paper/60 hover:text-paper" aria-label="Dismiss">
        ×
      </button>
    </div>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
