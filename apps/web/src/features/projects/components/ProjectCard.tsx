import type { ProjectListItem } from "@fastwork/shared";
import { CalendarDays, Tag, UserRound, CheckCircle2, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { OwnershipBadge } from "../../../components/ui/OwnershipBadge";
import { cn } from "../../../lib/cn";
import { formatCents, formatDate } from "../../../lib/formatters";
import { projectStatus } from "../../../lib/status";

type ProjectCardProps = {
  project: ProjectListItem;
  currentUserId?: string;
};

/** Enhanced project card with visual improvements and status badges */
export function ProjectCard({ project, currentUserId }: ProjectCardProps) {
  const status = projectStatus(project.status);
  const isOwn = Boolean(currentUserId && project.client.id === currentUserId);
  const daysUntilDeadline = Math.ceil(
    (new Date(project.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <Link
      to={`/projetos/${project.id}`}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isOwn
          ? "border-brand/70 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-brand"
          : "border-border bg-card hover:border-primary/30 hover:-translate-y-1"
      )}
    >
      {/* Status Badge */}
      <div className="absolute right-4 top-4 z-10">
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset shadow-sm",
            status.className
          )}
        >
          {status.label}
          {status.label === "Concluído" && <CheckCircle2 className="h-3 w-3" />}
          {status.label === "Em andamento" && <Clock className="h-3 w-3" />}
        </span>
      </div>

      {/* Project Title */}
      <div className="p-6 pb-4">
        {isOwn && <div className="mb-2"><OwnershipBadge kind="project" /></div>}
        
        <h2 
          className="line-clamp-2 min-w-0 break-words text-lg font-bold text-foreground mb-3"
          title={project.title}
        >
          {project.title}
        </h2>
        
        <p 
          className="line-clamp-3 text-sm leading-relaxed text-muted-foreground"
          title={project.description}
        >
          {project.description}
        </p>

        {/* Category Tags */}
        <div className="mt-4 flex flex-wrap gap-2">
          <div className="flex items-center gap-1.5 rounded-lg bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary ring-1 ring-inset ring-primary/10">
            <Tag className="h-3.5 w-3.5" />
            {project.category}
          </div>
        </div>
      </div>

      {/* Project Footer */}
      <div className="mt-auto border-t border-border bg-gradient-to-b from-transparent to-primary/5 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <UserRound className="h-4 w-4" />
              <span className="font-medium">{isOwn ? "Você" : project.client.name}</span>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-baseline gap-2">
              <span className="text-xs text-muted-foreground">Orçamento:</span>
              <span className="text-xl font-bold text-primary tabular-nums">
                {formatCents(project.budgetCents)}
              </span>
            </div>
            
            {/* Deadline Indicator */}
            <div className={cn(
              "flex items-center gap-1.5 text-xs font-medium",
              daysUntilDeadline < 7 ? "text-destructive" : "text-muted-foreground"
            )}>
              <CalendarDays className="h-3.5 w-3.5" />
              {daysUntilDeadline < 0 
                ? `${Math.abs(daysUntilDeadline)} dias atrasado`
                : daysUntilDeadline === 0 
                  ? "Hoje!"
                  : daysUntilDeadline < 7 
                    ? `${daysUntilDeadline} dias restantes`
                    : `Entrega ${formatDate(project.deadline)}`
              }
            </div>
          </div>
        </div>
      </div>

      {/* Hover Effect Gradient */}
      <div className="absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100 bg-gradient-to-br from-primary/5 to-transparent" />
    </Link>
  );
}
