// Made by Hexo
import { cn } from "../../lib/cn";

interface PercentageLoaderProps {
  /** Progress percentage (0–100). Omit for indeterminate mode. */
  percentage?: number;
  /** Visual variant. Defaults to `"default"`. */
  variant?: "default" | "brand" | "success" | "warning" | "danger";
  /** Show the percentage number below the bar. Defaults to `false`. */
  showLabel?: boolean;
  /** Optional label text. */
  label?: string;
  /** Custom className applied to the wrapper. */
  className?: string;
}

const barColors: Record<Exclude<PercentageLoaderProps["variant"], undefined>, string> = {
  default: "bg-foreground",
  brand: "bg-brand",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

/** A clean progress bar with optional percentage label and indeterminate mode. */
export function PercentageLoader({
  percentage,
  variant = "default",
  showLabel = false,
  label,
  className,
}: PercentageLoaderProps) {
  const display = label ?? (percentage !== undefined ? `${percentage}%` : undefined);

  return (
    <div className={cn("w-full", className)}>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            barColors[variant],
            percentage === undefined && "animate-[shimmer_1.5s_ease-in-out_infinite]",
          )}
          style={
            percentage !== undefined
              ? { width: `${Math.min(Math.max(percentage, 0), 100)}%` }
              : { width: "30%" }
          }
        />
      </div>
      {display && showLabel && (
        <p className="mt-1 text-xs text-muted-foreground">{display}</p>
      )}
    </div>
  );
}
