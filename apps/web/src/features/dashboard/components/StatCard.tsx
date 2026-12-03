import type { LucideIcon } from "lucide-react";
import { ButtonLink } from "../../../components/ui/Button";
import { cn } from "../../../lib/cn";

type StatTone = "primary" | "brand" | "success" | "accent";

const toneClasses: Record<StatTone, string> = {
  primary: "bg-primary/10 text-primary ring-primary/20",
  brand: "bg-brand/10 text-brand-soft-foreground ring-brand/25",
  success: "bg-success/10 text-success ring-success/20",
  accent: "bg-accent/10 text-accent ring-accent/20",
};

type StatCardProps = {
  label: string;
  value: string;
  icon: LucideIcon;
  href: string;
  tone: StatTone;
};

/** Clickable KPI card with an icon, value and supporting label. */
export function StatCard({ label, value, icon: Icon, href, tone }: StatCardProps) {
  return (
    <ButtonLink
      to={href}
      variant="secondary"
      className="!h-auto !justify-start !gap-4 !rounded-2xl !bg-card !p-4 !text-left hover:!bg-surface/60"
    >
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
          toneClasses[tone],
        )}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-2xl font-bold tabular-nums text-foreground">
          {value}
        </span>
        <span className="block truncate text-sm text-muted-foreground">{label}</span>
      </span>
    </ButtonLink>
  );
}
