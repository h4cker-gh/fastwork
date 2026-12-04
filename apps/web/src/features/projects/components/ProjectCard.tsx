import type { ProjectListItem } from "@fastwork/shared";
import { CalendarDays, Tag, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../../../lib/cn";
import { formatCents, formatDate } from "../../../lib/formatters";
import { projectStatus } from "../../../lib/status";
import { ReportButton } from "../../../features/reporting/components/ReportButton";

type ProjectCardProps = {
  project: ProjectListItem;
};

/** Compact project card used by the browse grid. */
export function ProjectCard({ project }: ProjectCardProps) {
  const status = projectStatus(project.status);

  return (
    <Link
      to={`/projetos/${project.id}`}
      className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-border-hover hover:bg-surface/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="line-clamp-2 min-w-0 break-words font-semibold text-foreground">
          {project.title}
        </h2>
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
            {project.client.name}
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

      <div className="mt-4 flex justify-end">
        <ReportButton type="project" id={project.id} variant="ghost" size="sm" />
      </div>
    </Link>
  );
}
