// Made by Hexo
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

type AlertVariant = "error" | "success";

type AlertProps = {
  children: ReactNode;
  variant?: AlertVariant;
};

const variantClasses: Record<AlertVariant, string> = {
  error: "border-danger/30 bg-danger/10 text-danger",
  success: "border-success/30 bg-success/10 text-success",
};

/** Inline feedback message used by forms, for errors and confirmations. */
export function Alert({ children, variant = "error" }: AlertProps) {
  const isSuccess = variant === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      aria-live={isSuccess ? "polite" : undefined}
      className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${variantClasses[variant]}`}
    >
      {isSuccess ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{children}</span>
    </div>
  );
}
