// Made by Hexo
import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "../../lib/cn";

// --- Inline toast runtime (avoids Vite resolution bug with ../lib/toast) ---
type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
}

let toastListeners = new Set<() => void>();
let toastQueue: ToastItem[] = [];

export function showToast(toast: Omit<ToastItem, "id">) {
  const id = Math.random().toString(36).slice(2, 10);
  const item: ToastItem = { id, ...toast };
  toastQueue = [...toastQueue, item];
  toastListeners.forEach((fn) => fn());
  setTimeout(() => {
    toastQueue = toastQueue.filter((t) => t.id !== id);
    toastListeners.forEach((fn) => fn());
  }, 4000);
}

export function subscribeToast(listener: () => void): () => void {
  toastListeners.add(listener);
  return () => {
    toastListeners.delete(listener);
  };
}

function getToastQueue(): ToastItem[] {
  return toastQueue;
}

const variantStyles: Record<ToastItem["variant"], string> = {
  success: "border-success/30 bg-success/10 text-success",
  error: "border-danger/30 bg-danger/10 text-danger",
  info: "border-link/30 bg-link/10 text-link",
};

const iconMap: Record<ToastItem["variant"], React.ReactNode> = {
  success: <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />,
  error: <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />,
  info: <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />,
};

function Toast({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  return (
    <div
      role="alert"
      className={cn(
        "w-full animate-[toast-in_0.3s_ease-out] rounded-xl border p-4 shadow-lg backdrop-blur",
        variantStyles[item.variant],
      )}
    >
      <div className="flex items-start gap-3">
        {iconMap[item.variant]}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground">{item.title}</p>
          {item.description && (
            <p className="mt-0.5 text-sm text-muted-foreground">{item.description}</p>
          )}
        </div>
        <button
          onClick={onDismiss}
          className="shrink-0 rounded-lg p-1 text-muted-foreground/60 hover:text-foreground transition-colors"
          aria-label="Fechar notificação"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Renders a stack of toast notifications at the bottom-right of the screen. */
export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>(getToastQueue);

  useEffect(() => {
    return subscribeToast(() => {
      setToasts(getToastQueue());
    });
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-50 flex w-full max-w-sm flex-col gap-3"
      aria-live="polite"
      aria-label="Notificações"
    >
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          item={toast}
          onDismiss={() => {
            setToasts((prev) => prev.filter((t) => t.id !== toast.id));
          }}
        />
      ))}
    </div>
  );
}
