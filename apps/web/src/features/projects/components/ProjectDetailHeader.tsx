import type { ProjectDetail } from "@fastwork/shared";
import { ArrowLeft, CalendarDays, Tag, Trash2, UserRound, Clock, DollarSign, Briefcase } from "lucide-react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Avatar } from "../../../components/ui/Avatar";
import { Button } from "../../../components/ui/Button";
import { OwnershipBadge } from "../../../components/ui/OwnershipBadge";
import { showToast } from "../../../components/ui/Toast";
import { ApiError } from "../../../lib/api";
import { cn } from "../../../lib/cn";
import { formatCents, formatDate } from "../../../lib/formatters";
import { projectStatus } from "../../../lib/status";
import { apiRequest } from "../../../lib/api";

type ProjectDetailHeaderProps = {
  project: ProjectDetail;
  isClient?: boolean;
  onDeleted?: () => void;
};

/** Enhanced project header with better visual organization */
export function ProjectDetailHeader({ project, isClient, onDeleted }: ProjectDetailHeaderProps) {
  const status = projectStatus(project.status);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const daysUntilDeadline = Math.ceil(
    (new Date(project.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      await apiRequest(`/projects/${project.id}`, {
        method: "DELETE",
      });
      showToast({
        variant: "success",
        title: "Projeto excluído",
        description: "O projeto foi removido com sucesso.",
      });
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
      void queryClient.invalidateQueries({ queryKey: ["myProjects"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      navigate("/projetos");
      onDeleted?.();
    } catch (error) {
      showToast({
        variant: "error",
        title: "Não foi possível excluir",
        description:
          error instanceof ApiError ? error.message : "Tente novamente em instantes.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="rounded-3xl border border-border bg-card shadow-sm overflow-hidden">
      {/* Header Top */}
      <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 py-5 sm:px-8 sm:py-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Link
              to="/projetos"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar aos projetos
            </Link>
            <span
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset",
                status.className,
              )}
            >
              {status.label}
            </span>
            {isClient && <OwnershipBadge kind="project" />}
          </div>
          
          <h1 
            className="break-words text-2xl sm:text-3xl font-bold tracking-tight text-foreground"
            title={project.title}
          >
            {project.title}
          </h1>
          
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Tag className="h-4 w-4" aria-hidden="true" />
              <span className="font-medium" title={project.category}>
                {project.category}
              </span>
            </div>
            <div className={cn(
              "flex items-center gap-1.5",
              daysUntilDeadline < 7 ? "text-destructive" : "text-muted-foreground"
            )}>
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>
                {daysUntilDeadline < 0 
                  ? `${Math.abs(daysUntilDeadline)} dias atrasado`
                  : daysUntilDeadline === 0 
                    ? "Hoje!"
                    : daysUntilDeadline < 7 
                      ? `${daysUntilDeadline} dias restantes`
                      : `Entrega ${formatDate(project.deadline)}`
                }
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Key Info Section */}
      <div className="grid gap-6 border-t border-border bg-gradient-to-b from-background to-primary/5 px-6 py-6 sm:px-8 sm:py-8 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Orçamento</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums text-primary">
              {formatCents(project.budgetCents)}
            </span>
            <DollarSign className="h-6 w-6 text-muted-foreground" />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</p>
          <div className="flex items-center gap-2">
            <span className={cn("text-lg font-medium", status.className.split(" ")[0])}>
              {status.label}
            </span>
            {status.label === "Concluído" && (
              <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Publicado</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Briefcase className="h-5 w-5" />
            {formatDate(project.createdAt)}
          </div>
        </div>
      </div>

      {/* Client Info */}
      <div className="border-t border-border bg-surface px-6 py-5 sm:px-8 sm:py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Link to={`/perfil/${project.client.id}`} className="flex items-center gap-3">
              <Avatar name={project.client.name} src={project.client.avatarUrl} size="md" />
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{project.client.name}</p>
                <p className="text-sm text-muted-foreground">Cliente</p>
              </div>
              <UserRound className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </div>

          {project.freelancer && (
            <div className="flex min-w-0 items-center gap-4 border-t border-border pt-4 sm:border-t-0 sm:pt-0">
              <Link to={`/perfil/${project.freelancer.id}`} className="flex items-center gap-3">
                <Avatar name={project.freelancer.name} src={project.freelancer.avatarUrl} size="md" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{project.freelancer.name}</p>
                  <p className="text-sm text-primary">Freelancer</p>
                </div>
                <UserRound className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <Alert variant="error">
          <p className="font-medium">Confirmar exclusão</p>
          <p className="mt-1 text-sm">Tem certeza que deseja deletar este projeto? Esta ação não pode ser desfeita.</p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
              Cancelar
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={handleDelete}
              isLoading={isDeleting}
            >
              Deletar projeto
            </Button>
          </div>
        </Alert>
      )}

      {project.status === "OPEN" && isClient && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-4 text-danger hover:text-danger hover:bg-danger/10"
          onClick={() => setShowDeleteConfirm(true)}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Deletar projeto
        </Button>
      )}
    </section>
  );
}
