// Made by Hexo
import { cn } from "../../lib/cn";

const statusMap: Record<string, { label: string; className: string }> = {
  // Portuguese
  ativo: { label: "Ativo", className: "bg-success/15 text-success ring-success/30" },
  pendente: { label: "Pendente", className: "bg-warning/15 text-warning ring-warning/30" },
  finalizado: { label: "Finalizado", className: "bg-link/15 text-link ring-link/30" },
  cancelado: { label: "Cancelado", className: "bg-danger/15 text-danger ring-danger/30" },
  em_andamento: { label: "Em andamento", className: "bg-primary/15 text-primary ring-primary/30" },
  // English
  open: { label: "Aberto", className: "bg-success/15 text-success ring-success/30" },
  pending: { label: "Pendente", className: "bg-warning/15 text-warning ring-warning/30" },
  completed: { label: "Finalizado", className: "bg-link/15 text-link ring-link/30" },
  cancelled: { label: "Cancelado", className: "bg-danger/15 text-danger ring-danger/30" },
  in_progress: { label: "Em andamento", className: "bg-primary/15 text-primary ring-primary/30" },
};

type StatusBadgeProps = {
  status: string;
  className?: string;
};

/**
 * Small pill badge that maps status strings to color-coded labels.
 * Supports Portuguese and English status values; falls back to gray for unknown.
 */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalized = status.toLowerCase().trim();
  const config = statusMap[normalized];

  const label = config?.label ?? status;
  const baseClasses = cn(
    "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset",
    config?.className ?? "bg-muted text-muted-foreground ring-border",
    className,
  );

  return <span className={baseClasses}>{label}</span>;
}
