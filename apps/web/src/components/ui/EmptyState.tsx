// Made by Hexo
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
};

/**
 * Centered empty state for pages with no data to display.
 * Renders a large muted icon, title, description, and optional action button.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 py-16 text-center sm:py-24",
        className,
      )}
    >
      <div className="rounded-full bg-surface p-4 text-muted-foreground ring-1 ring-border">
        <Icon className="h-12 w-12" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-display font-semibold text-foreground">
          {title}
        </h3>
        <p className="max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
