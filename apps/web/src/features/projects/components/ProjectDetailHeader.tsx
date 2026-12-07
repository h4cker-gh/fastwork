import type { ProjectDetail } from "@fastwork/shared";
import { ArrowLeft, CalendarDays, Tag, Trash2, UserRound } from "lucide-react";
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

/** Project identity block used at the top of the detail page. */
export function ProjectDetailHeader({ project, isClient, onDeleted }: ProjectDetailHeaderProps) {
  const status = projectStatus(project.status);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
            {isClient && <OwnershipBadge kind="project" />}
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
          <Link to={`/perfil/${project.client.id}`} className="flex items-center gap-3">
            <Avatar name={project.client.name} src={project.client.avatarUrl} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{project.client.name}</p>
              <p className="text-xs text-muted-foreground">
                Publicou em {formatDate(project.createdAt)}
              </p>
            </div>
            <UserRound className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </div>
        {project.freelancer && (
          <div className="flex items-center gap-3">
            <Link to={`/perfil/${project.freelancer.id}`} className="flex items-center gap-2">
              <Avatar name={project.freelancer.name} src={project.freelancer.avatarUrl} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-info">{project.freelancer.name}</p>
                <p className="text-xs text-muted-foreground">Freelancer</p>
              </div>
              <UserRound className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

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
          className="mt-3 text-danger hover:text-danger hover:bg-danger/10"
          onClick={() => setShowDeleteConfirm(true)}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Deletar projeto
        </Button>
      )}
    </section>
  );
}
