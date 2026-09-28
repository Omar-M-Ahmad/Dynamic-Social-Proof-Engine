"use client";

// =============================================================================
// Toast notification system.
//
// One provider mounted at the locale layout; any client component calls
// useToast().error/success/info. Design decisions:
//  - Logical CSS properties (end-4, border-s-4) so it mirrors correctly in RTL.
//  - Errors use role="alert" (announced immediately); others use role="status".
//  - Identical messages within DEDUPE_WINDOW_MS collapse into one toast, which
//    also absorbs React Strict Mode's double-invoked effects in development.
//  - Uncaught promise rejections / runtime errors are funnelled here too, so a
//    failure never surfaces as a raw framework error to the customer.
// =============================================================================

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";

type ToastKind = "error" | "success" | "info";

interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

interface ToastApi {
  error: (message: string) => void;
  success: (message: string) => void;
  info: (message: string) => void;
}

const MAX_VISIBLE = 4;
const DEDUPE_WINDOW_MS = 1500;
const DURATION_MS: Record<ToastKind, number> = { error: 7000, success: 4000, info: 5000 };

const KIND_STYLE: Record<ToastKind, { icon: typeof Info; accent: string; iconColor: string }> = {
  error: { icon: XCircle, accent: "border-s-rose-500", iconColor: "text-rose-500" },
  success: { icon: CheckCircle2, accent: "border-s-emerald-500", iconColor: "text-emerald-500" },
  info: { icon: Info, accent: "border-s-brand-600", iconColor: "text-brand-600" },
};

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const t = useTranslations("toast");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const recent = useRef(new Map<string, number>());

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const push = useCallback((kind: ToastKind, message: string) => {
    const now = Date.now();
    const key = `${kind}:${message}`;
    const last = recent.current.get(key);
    if (last !== undefined && now - last < DEDUPE_WINDOW_MS) return;
    recent.current.set(key, now);

    setToasts((current) =>
      [...current, { id: nextId.current++, kind, message }].slice(-MAX_VISIBLE)
    );
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      error: (message) => push("error", message),
      success: (message) => push("success", message),
      info: (message) => push("info", message),
    }),
    [push]
  );

  // Last line of defence: anything that escapes local handling becomes a toast.
  const genericError = t("unexpected");
  useEffect(() => {
    const onRejection = () => push("error", genericError);
    const onError = (event: ErrorEvent) => {
      // Benign browser notice fired by layout libraries; not an actual failure.
      if (event.message?.includes("ResizeObserver")) return;
      push("error", genericError);
    };

    window.addEventListener("unhandledrejection", onRejection);
    window.addEventListener("error", onError);
    return () => {
      window.removeEventListener("unhandledrejection", onRejection);
      window.removeEventListener("error", onError);
    };
  }, [push, genericError]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[200] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:end-4 sm:w-full sm:max-w-sm"
        aria-live="polite"
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} closeLabel={t("close")} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({
  item,
  closeLabel,
  onDismiss,
}: {
  item: ToastItem;
  closeLabel: string;
  onDismiss: (id: number) => void;
}) {
  const [paused, setPaused] = useState(false);
  const { icon: Icon, accent, iconColor } = KIND_STYLE[item.kind];

  // Auto-dismiss, suspended while the pointer rests on the toast so long
  // messages can be read.
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => onDismiss(item.id), DURATION_MS[item.kind]);
    return () => clearTimeout(timer);
  }, [paused, item.id, item.kind, onDismiss]);

  return (
    <div
      role={item.kind === "error" ? "alert" : "status"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`pointer-events-auto flex animate-toast-in items-start gap-3 rounded-xl border border-gray-100 border-s-4 bg-white p-3.5 shadow-lg shadow-gray-900/5 ${accent}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} strokeWidth={2} />
      <p className="flex-1 text-sm leading-relaxed text-gray-700">{item.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label={closeLabel}
        className="shrink-0 text-gray-300 transition-colors hover:text-gray-500"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within <ToastProvider>");
  return ctx;
}
