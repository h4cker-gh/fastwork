// Made by Hexo
import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "./Button";
import { cn } from "../../lib/cn";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmText: string;
  onConfirm: () => void;
  confirmVariant?: "default" | "destructive";
  cancelText?: string;
  isLoading?: boolean;
};

/**
 * Modal dialog for confirmations (delete, cancel, etc.).
 * Backdrop-click and Escape key both close the dialog.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmText,
  onConfirm,
  confirmVariant = "destructive",
  cancelText = "Cancelar",
  isLoading = false,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onOpenChange(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onOpenChange(false);
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
    >
      <div className="w-full max-w-md animate-[toast-in_0.2s_ease-out] rounded-2xl border-border bg-card p-6 shadow-xl">
        <div className="flex items-start gap-4">
          <div className="shrink-0 rounded-full bg-danger/15 p-2.5 text-danger">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h3
              id="confirm-dialog-title"
              className="text-base font-display font-semibold text-foreground"
            >
              {title}
            </h3>
            <p
              id="confirm-dialog-desc"
              className="mt-1 text-sm text-muted-foreground"
            >
              {description}
            </p>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="shrink-0 rounded-lg p-1.5 text-muted-foreground/60 hover:text-foreground transition-colors"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            {cancelText}
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
            className={cn(
              confirmVariant === "destructive" &&
                "bg-danger hover:bg-danger/90 text-white shadow-none",
            )}
            isLoading={isLoading}
            disabled={isLoading}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
