import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { ProjectDetail, ProposalListItem } from "@fastwork/shared";
import { FileQuestion, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { Alert } from "../components/ui/Alert";
import { Button, ButtonLink } from "../components/ui/Button";
import { DetailSkeleton } from "../components/ui/DetailSkeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { useAuth } from "../features/auth/AuthContext";
import { ProjectDetailHeader } from "../features/projects/components/ProjectDetailHeader";
import { ProposalForm } from "../features/projects/components/ProposalForm";
import { ProposalList } from "../features/projects/components/ProposalList";
import { ReportButton } from "../features/reporting/components/ReportButton";
import { apiRequest } from "../lib/api";
import { projectStatus } from "../lib/status";

/** Project detail with proposals for the client and an application form for freelancers. */
export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const projectQuery = useQuery({
    queryKey: ["project", id],
    queryFn: async () => {
      const response = await apiRequest<{ project: ProjectDetail }>(`/projects/${id}`);
      return response.project;
    },
    enabled: Boolean(id),
  });

  const proposalsQuery = useQuery({
    queryKey: ["proposals", id],
    queryFn: async () => {
      const response = await apiRequest<{ proposals: ProposalListItem[] }>(
        `/proposals/project/${id}`,
      );
      return response.proposals;
    },
    enabled: Boolean(id) && Boolean(user),
  });

  if (projectQuery.isLoading) {
    return <DetailSkeleton />;
  }

  if (projectQuery.error || !projectQuery.data) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Projeto não encontrado"
        description={
          projectQuery.error instanceof Error
            ? projectQuery.error.message
            : "O endereço pode estar incorreto ou o projeto foi removido."
        }
        action={
          <Button size="sm" variant="secondary" onClick={() => void projectQuery.refetch()}>
            Tentar novamente
          </Button>
        }
      />
    );
  }

  const project = projectQuery.data;
  const proposals = proposalsQuery.data ?? [];
  const isClient = user?.id === project.client.id;
  const hasProposed = Boolean(
    user && proposals.some((proposal) => proposal.freelancer.id === user.id),
  );
  const canPropose = Boolean(user && !isClient && project.status === "OPEN" && !hasProposed);

  return (
    <div className="space-y-6 pb-6">
      <div className="flex justify-between items-start">
        <ProjectDetailHeader project={project} isClient={isClient} />
        <ReportButton type="project" id={project.id} variant="ghost" size="sm" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="mb-3 text-lg font-semibold text-foreground">Descrição</h2>
            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
              {project.description}
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-foreground">Propostas</h2>
              <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-medium tabular-nums text-muted-foreground">
                {user ? proposals.length : "—"}
              </span>
            </div>

            {user ? (
              <>
                {proposalsQuery.error && (
                  <Alert>Não foi possível carregar as propostas deste projeto.</Alert>
                )}

                <ProposalList
                  proposals={proposals}
                  canManage={Boolean(isClient && project.status === "OPEN")}
                  projectId={project.id}
                  emptyTitle="Nenhuma proposta ainda"
                  emptyDescription="As propostas enviadas por freelancers aparecerão aqui."
                />
              </>
            ) : (
              <div className="flex flex-col items-start gap-3 rounded-xl bg-surface p-5 ring-1 ring-inset ring-border">
                <p className="text-sm text-muted-foreground">
                  Entre na sua conta para ver as propostas e enviar a sua.
                </p>
                <ButtonLink
                  to="/entrar"
                  size="sm"
                  state={{ from: `/projetos/${project.id}` }}
                >
                  Entrar para participar
                </ButtonLink>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Resumo
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Propostas</dt>
                <dd className="font-semibold tabular-nums text-foreground">{proposals.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Prazo</dt>
                <dd className="font-semibold text-foreground">
                  {new Date(project.deadline).toLocaleDateString("pt-BR")}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Status</dt>
                <dd className="font-semibold text-foreground">
                  {projectStatus(project.status).label}
                </dd>
              </div>
            </dl>
          </section>

          {canPropose && (
            <section className="rounded-2xl border border-border bg-card p-5">
              <h2 className="mb-4 text-lg font-semibold text-foreground">Enviar proposta</h2>
              <ProposalForm
                projectId={project.id}
                onSubmitted={() => {
                  void queryClient.invalidateQueries({ queryKey: ["proposals", id] });
                  void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
                }}
              />
            </section>
          )}

          {hasProposed && (
            <Alert variant="success">
              Você já enviou uma proposta para este projeto. Acompanhe o status em Propostas.
            </Alert>
          )}

          {isClient && (
            <Alert variant="success">
              Você é o cliente deste projeto. Gerencie as propostas na coluna ao lado.
            </Alert>
          )}
        </aside>
      </div>
    </div>
  );
}
