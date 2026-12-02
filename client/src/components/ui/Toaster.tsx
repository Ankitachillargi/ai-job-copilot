"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

type ToastKind = "success" | "error" | "warning" | "info";

interface Toast {
  id: string;
  message: string;
  kind: ToastKind;
}

type ToastHandler = (message: string, kind?: ToastKind) => void;

// Module-level handler so it can be called from outside React tree.
let _addToast: ToastHandler = () => {};

export function toast(message: string, kind: ToastKind = "info") {
  _addToast(message, kind);
}
export const toastSuccess = (m: string) => toast(m, "success");
export const toastError = (m: string) => toast(m, "error");
export const toastWarning = (m: string) => toast(m, "warning");

const icons: Record<ToastKind, React.ReactNode> = {
  success: <CheckCircle className="w-4 h-4 text-[var(--success)]" />,
  error: <XCircle className="w-4 h-4 text-[var(--danger)]" />,
  warning: <AlertTriangle className="w-4 h-4 text-[var(--warning)]" />,
  info: <Info className="w-4 h-4 text-[var(--primary)]" />,
};

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    _addToast = (message, kind = "info") => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev.slice(-4), { id, message, kind }]);
      setTimeout(() => remove(id), 4000);
    };
  }, [remove]);

  if (!toasts.length) return null;

  return (
    <div
      aria-live="assertive"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 items-end"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-slide-in-right card flex items-start gap-3 px-4 py-3 min-w-[280px] max-w-sm shadow-[var(--shadow-lg)]"
          role="alert"
        >
          <span className="mt-0.5 shrink-0">{icons[t.kind]}</span>
          <p className="text-sm text-[var(--text)] flex-1 leading-relaxed">{t.message}</p>
          <button
            onClick={() => remove(t.id)}
            className="btn btn-ghost btn-sm p-1 ml-1 shrink-0 text-[var(--text-muted)] hover:text-[var(--text)]"
            aria-label="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
