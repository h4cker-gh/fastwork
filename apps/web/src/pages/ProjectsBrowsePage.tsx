import { useQuery } from "@tanstack/react-query";
import type { ProjectListItem } from "@fastwork/shared";
import { Plus, Search, SearchX } from "lucide-react";
import { useState } from "react";
import { Button, ButtonLink } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ListSkeleton } from "../components/ui/ListSkeleton";
import { PageHeader } from "../components/ui/PageHeader";
import { useAuth } from "../features/auth/AuthContext";
import { ProjectCard } from "../features/projects/components/ProjectCard";
import { ProjectFilters } from "../features/projects/components/ProjectFilters";
import { PROJECT_PAGE_SIZE } from "../features/projects/data";
import { apiRequest } from "../lib/api";

type PaginatedProjects = {
  items: ProjectListItem[];
  pagination: { page: number; limit: number; total: number; pages: number };
};

/** Browse page for open and in-progress projects. */
export function ProjectsBrowsePage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("Todos");

  const { data, isLoading, error, refetch } = useQuery<PaginatedProjects>({
    queryKey: ["projects", { page, category }],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PROJECT_PAGE_SIZE),
      });

      if (category !== "Todos") {
        params.set("category", category);
      }

      return apiRequest<PaginatedProjects>(`/projects?${params.toString()}`);
    },
  });

  const projects = data?.items ?? [];
  const totalPages = data?.pagination.pages ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projetos"
        description="Encontre trabalhos publicados por clientes e envie sua proposta."
        actions={
          <ButtonLink to="/projetos/novo" size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Novo projeto
          </ButtonLink>
        }
      />

      <ProjectFilters
        value={category}
        onChange={(nextCategory) => {
          setCategory(nextCategory);
          setPage(1);
        }}
      />

      {isLoading ? (
        <ListSkeleton rows={6} />
      ) : error ? (
        <EmptyState
          icon={SearchX}
          title="Não foi possível carregar os projetos"
          description={error.message}
          action={
            <Button size="sm" variant="secondary" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          }
        />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Nenhum projeto encontrado"
          description="Tente outra categoria ou volte mais tarde para ver novos projetos."
          action={
            category !== "Todos" ? (
              <Button size="sm" variant="secondary" onClick={() => setCategory("Todos")}>
                Ver todas as categorias
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} currentUserId={user?.id} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav
          className="flex flex-wrap items-center justify-center gap-2 border-t border-border pt-5"
          aria-label="Paginação de projetos"
        >
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Anterior
          </Button>
          <span className="px-3 text-sm tabular-nums text-muted-foreground">
            {page} de {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          >
            Próxima
          </Button>
        </nav>
      )}
    </div>
  );
}
