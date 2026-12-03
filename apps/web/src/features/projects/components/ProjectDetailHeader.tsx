import type { ProjectDetail } from "@fastwork/shared";
import { ArrowLeft, CalendarDays, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar } from "../../../components/ui/Avatar";
import { cn } from "../../../lib/cn";
import { formatCents, formatDate } from "../../../lib/formatters";
import { projectStatus } from "../../../lib/status";

type ProjectDetailHeaderProps = {
  project: ProjectDetail;
};

/** Project identity block used at the top of the detail page. */
export function ProjectDetailHeader({ project }: ProjectDetailHeaderProps) {
  const status = projectStatus(project.status);

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <Link
        to="/projetos"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Voltar aos projetos
      </Link>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
                status.className,
              )}
            >
              {status.label}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Tag className="h-4 w-4" aria-hidden="true" />
              {project.category}
            </span>
          </div>
          <h1 className="break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {project.title}
          </h1>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Prazo: {formatDate(project.deadline)}
          </p>
        </div>

        <div className="shrink-0 rounded-xl bg-surface px-4 py-3 text-left ring-1 ring-inset ring-border sm:text-right">
          <p className="text-xs text-muted-foreground">Orçamento</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-primary">
            {formatCents(project.budgetCents)}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={project.client.name} src={project.client.avatarUrl} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{project.client.name}</p>
            <p className="text-xs text-muted-foreground">
              Publicou em {formatDate(project.createdAt)}
            </p>
          </div>
        </div>
        {project.freelancer && (
          <p className="text-sm text-info">
            Freelancer: <span className="font-medium">{project.freelancer.name}</span>
          </p>
        )}
      </div>
    </section>
  );
}
