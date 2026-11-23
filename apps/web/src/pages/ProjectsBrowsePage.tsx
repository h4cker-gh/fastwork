import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CalendarDays, Tag, Wallet } from "lucide-react";
import { ButtonLink } from "../components/ui/Button";
import { cn } from "../lib/cn";

const categories = [
  "Todos",
  "Design",
  "Desenvolvimento Web",
  "Mobile",
  "Redação",
  "Tradução",
  "Marketing",
  "Vídeo",
  "Áudio",
];

function formatCents(value: number): string {
  return `R$ ${(value / 100).toLocaleString("pt-BR")}`;
}

function statusLabel(status: string): string {
  const map: Record<string, string> = {
    OPEN: "Aberto",
    IN_PROGRESS: "Em andamento",
    DELIVERED: "Entregue",
    COMPLETED: "Concluído",
    CANCELLED: "Cancelado",
  };
  return map[status] ?? status;
}

function statusBadge(status: string): string {
  const map: Record<string, string> = {
    OPEN: "bg-success/20 text-success",
    IN_PROGRESS: "bg-warning/20 text-warning",
    DELIVERED: "bg-info/20 text-info",
    COMPLETED: "bg-muted-foreground/20 text-muted-foreground",
    CANCELLED: "bg-danger/20 text-danger",
  };
  return map[status] ?? "";
}

type ProjectListItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  budgetCents: number;
  deadline: string;
  status: string;
  createdAt: string;
  client: { id: string; name: string; avatarUrl: string | null };
};

type PaginatedProjects = {
  items: ProjectListItem[];
  pagination: { page: number; limit: number; total: number; pages: number };
};

export function ProjectsBrowsePage() {
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("Todos");

  const { data, isLoading } = useQuery<PaginatedProjects>({
    queryKey: ["projects", { page, category }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        ...(category !== "Todos" ? { category } : {}),
      });
      const resp = await fetch(`/api/projects?${params}`);
      if (!resp.ok) throw new Error("Falha ao carregar projetos");
      return resp.json();
    },
  });

  const projects = data?.items ?? [];
  const totalPages = data?.pagination.pages ?? 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Projetos</h1>
        <ButtonLink to="/projetos/novo" variant="primary" size="sm">
          Novo Projeto
        </ButtonLink>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat);
              setPage(1);
            }}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              category === cat
                ? "bg-primary text-primary-foreground"
                : "bg-surface text-muted-foreground hover:bg-surface-hover",
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Project list */}
      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          Carregando...
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <p className="text-muted-foreground">Nenhum projeto encontrado.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projetos/${project.id}`}
              className="block rounded-xl border bg-card p-5 transition-colors hover:border-border-hover"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="font-semibold text-foreground">{project.title}</h2>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {project.description}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-semibold text-primary">{formatCents(project.budgetCents)}</p>
                  <span
                    className={cn(
                      "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
                      statusBadge(project.status),
                    )}
                  >
                    {statusLabel(project.status)}
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5" />
                  {project.category}
                </span>
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {new Date(project.deadline).toLocaleDateString("pt-BR")}
                </span>
                <span className="flex items-center gap-1">
                  <Wallet className="h-3.5 w-3.5" />
                  {new Date(project.createdAt).toLocaleDateString("pt-BR")}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <ButtonLink
            to="#"
            variant="ghost"
            size="sm"
            className={page <= 1 ? "pointer-events-none opacity-50" : undefined}
            onClick={(e) => {
              e.preventDefault();
              if (page > 1) setPage(page - 1);
            }}
          >
            Anterior
          </ButtonLink>
          <span className="px-3 text-sm text-muted-foreground">
            {page} de {totalPages}
          </span>
          <ButtonLink
            to="#"
            variant="ghost"
            size="sm"
            className={page >= totalPages ? "pointer-events-none opacity-50" : undefined}
            onClick={(e) => {
              e.preventDefault();
              if (page < totalPages) setPage(page + 1);
            }}
          >
            Próximo
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
