import { useQuery } from "@tanstack/react-query";
import type { ProjectListItem } from "@fastwork/shared";
import { Plus, Search, SearchX, TrendingUp, Users, Award } from "lucide-react";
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
import { Link } from "react-router-dom";

type PaginatedProjects = {
  items: ProjectListItem[];
  pagination: { page: number; limit: number; total: number; pages: number };
};

type SortOption = "newest" | "budget" | "deadline";

/** Browse page for open and in-progress projects. */
export function ProjectsBrowsePage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("Todos");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const { data, isLoading, error, refetch } = useQuery<PaginatedProjects>({
    queryKey: ["projects", { page, category, search, sortBy }],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PROJECT_PAGE_SIZE),
        sortBy: sortBy === "newest" ? "createdAt,desc" : sortBy === "budget" ? "budgetCents,desc" : "deadline,asc",
      });

      if (category !== "Todos") {
        params.set("category", category);
      }

      if (search) {
        params.set("search", search);
      }

      return apiRequest<PaginatedProjects>(`/projects?${params.toString()}`);
    },
  });

  const projects = data?.items ?? [];
  const totalPages = data?.pagination.pages ?? 0;

  return (
    <div className="space-y-8 pb-6">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-background to-background p-8 md:p-12">
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Encontre seu próximo grande projeto
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8">
            Milhares de empresas e freelancers já estão conectados na Fastwork. 
            Encontre trabalhos que combinam com suas habilidades.
          </p>
          
          {/* Search Bar */}
          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Busque por palavras-chave..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-background/50 backdrop-blur-sm shadow-sm focus:ring-2 focus:ring-ring focus:outline-none transition-all text-lg"
            />
          </div>
        </div>
        
        {/* Stats */}
        <div className="absolute bottom-4 right-4 flex gap-6 text-sm">
          <div className="flex items-center gap-2 text-foreground/80">
            <TrendingUp className="h-4 w-4" />
            <span>{data?.pagination.total ?? 0} projetos ativos</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-foreground/80">
            <Users className="h-4 w-4" />
            <span>{data?.pagination.total ? Math.ceil(data.pagination.total / 10) : 0} categorias</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Projetos"
          description="Encontre trabalhos publicados por clientes e envie sua proposta."
          actions={
            <ButtonLink to="/projetos/novo" size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              Publicar Projeto
            </ButtonLink>
          }
        />
        
        {/* Sort Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground hidden sm:inline">Ordenar por:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none cursor-pointer"
          >
            <option value="newest">Mais novos</option>
            <option value="budget">Maior orçamento</option>
            <option value="deadline">Mais urgentes</option>
          </select>
        </div>
      </div>

      {/* Category Filters */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold px-1">Categorias</h3>
        <ProjectFilters
          value={category}
          onChange={(nextCategory) => {
            setCategory(nextCategory);
            setPage(1);
          }}
        />
      </div>

      {/* Projects Grid */}
      {isLoading ? (
        <ListSkeleton count={6} />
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
          description={
            search 
              ? "Tente buscar por outros termos ou mude as categorias."
              : "Tente outra categoria ou volte mais tarde para ver novos projetos."
          }
          action={
            category !== "Todos" ? (
              <Button size="sm" variant="secondary" onClick={() => setCategory("Todos")}>
                Ver todas as categorias
              </Button>
            ) : search ? (
              <Button size="sm" variant="secondary" onClick={() => setSearch("")}>
                Limpar busca
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Exibindo {projects.length} de {data?.pagination.total || 0} projetos
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} currentUserId={user?.id} />
            ))}
          </div>
        </>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          className="flex flex-wrap items-center justify-center gap-2 border-t border-border pt-8"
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
