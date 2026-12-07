import type { ProjectListItem } from "@fastwork/shared";
import { CalendarDays, Tag, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { OwnershipBadge } from "../../../components/ui/OwnershipBadge";
import { cn } from "../../../lib/cn";
import { formatCents, formatDate } from "../../../lib/formatters";
import { projectStatus } from "../../../lib/status";

type ProjectCardProps = {
  project: ProjectListItem;
  currentUserId?: string;
};

/** Compact project card used by the browse grid, highlighted when it is yours. */
export function ProjectCard({ project, currentUserId }: ProjectCardProps) {
  const status = projectStatus(project.status);
  const isOwn = Boolean(currentUserId && project.client.id === currentUserId);

  return (
    <Link
      to={`/projetos/${project.id}`}
      className={cn(
        "group flex h-full flex-col rounded-2xl border p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isOwn
          ? "border-brand/70 bg-gradient-to-br from-brand/15 via-card to-card shadow-[0_0_0_1px_rgba(255,198,51,0.3)] hover:border-brand"
          : "border-border bg-card hover:border-border-hover hover:bg-surface/30",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          {isOwn && <OwnershipBadge kind="project" />}
          <h2 className="line-clamp-2 min-w-0 break-words font-semibold text-foreground">
            {project.title}
          </h2>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
            status.className,
          )}
        >
          {status.label}
        </span>
      </div>

      <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
        {project.description}
      </p>

      <div className="mt-5 flex items-end justify-between gap-4 border-t border-border pt-4">
        <div className="min-w-0 space-y-2 text-xs text-muted-foreground">
          <p className="flex items-center gap-1.5 truncate">
            <UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {isOwn ? "Você" : project.client.name}
          </p>
          <p className="flex items-center gap-1.5 truncate">
            <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {project.category}
          </p>
          <p className="flex items-center gap-1.5 truncate">
            <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Prazo {formatDate(project.deadline)}
          </p>
        </div>
        <p className="shrink-0 text-right text-base font-semibold tabular-nums text-primary">
          {formatCents(project.budgetCents)}
        </p>
      </div>
    </Link>
  );
}
