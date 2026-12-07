// Made by Hexo
import { Crown, Handshake, Sparkles } from "lucide-react";
import { cn } from "../../lib/cn";

export type OwnershipKind =
  | "project"
  | "proposal"
  | "contract-client"
  | "contract-freelancer";

type OwnershipConfig = {
  label: string;
  icon: typeof Crown;
  className: string;
};

const config: Record<OwnershipKind, OwnershipConfig> = {
  project: {
    label: "Seu projeto",
    icon: Crown,
    className: "bg-brand/20 text-brand-soft-foreground ring-brand/40",
  },
  proposal: {
    label: "Sua proposta",
    icon: Sparkles,
    className: "bg-primary/15 text-primary ring-primary/30",
  },
  "contract-client": {
    label: "Seu contrato",
    icon: Handshake,
    className: "bg-brand/20 text-brand-soft-foreground ring-brand/40",
  },
  "contract-freelancer": {
    label: "Seu contrato",
    icon: Handshake,
    className: "bg-primary/15 text-primary ring-primary/30",
  },
};

/** Small badge that marks content belonging to the signed-in user. */
export function OwnershipBadge({
  kind,
  className,
}: {
  kind: OwnershipKind;
  className?: string;
}) {
  const { label, icon: Icon, className: toneClass } = config[kind];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        toneClass,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
