import { useQuery } from "@tanstack/react-query";
import type { ProjectListItem } from "@fastwork/shared";
import { FileQuestion, Folder, FileText } from "lucide-react";
import { ButtonLink } from "../../../components/ui/Button";
import { EmptyState } from "../../../components/ui/EmptyState";
import { ListSkeleton } from "../../../components/ui/ListSkeleton";
import { ProjectCard } from "../../../features/projects/components/ProjectCard";
import { ReportButton } from "../../../features/reporting/components/ReportButton";
import { useAuth } from "../../../features/auth/AuthContext";
import { apiRequest } from "../../../lib/api";
import { SECTION_COLORS } from "../../../lib/reporting";
import { Link } from "react-router-dom";

type MyProjectsSectionProps = {
  title: string;
  description: string;
  status: string;
  icon: React.ElementType;
};

export function MyProjectsSection({ title, description, status, icon: Icon }: MyProjectsSectionProps) {
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["myProjects", status],
    queryFn: async () => {
      const response = await apiRequest<{ items: ProjectListItem[] }>("/projects/my");
      return status ? response.items.filter((project) => project.status === status) : response.items;
    },
  });

  if (isLoading) {
    return <ListSkeleton />;
  }

  if (error) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Erro ao carregar"
        description="Não foi possível carregar seus projetos."
      />
    );
  }

  const projects = data ?? [];
  const colors = SECTION_COLORS.MY_PROJECTS;

  if (projects.length === 0) {
    return (
      <div className={`rounded-2xl border ${colors.border} bg-card p-6`}>
        <div className="flex flex-col items-center justify-center py-12">
          <div className={`rounded-full p-4 ${colors.bg}`}>
            <Icon className={`h-8 w-8 ${colors.text}`} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-foreground">Nenhum projeto</h3>
          <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
            {description}
          </p>
          <ButtonLink
            to="/projetos/novo"
            variant="primary"
            className={`mt-6 ${colors.text} hover:${colors.bg}`}
          >
            Criar projeto
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border ${colors.border} bg-card p-6`}>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`rounded-xl p-2 ${colors.bg}`}>
            <Icon className={`h-5 w-5 ${colors.text}`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            <p className="text-sm text-muted-foreground">{projects.length} projeto(s)</p>
          </div>
        </div>
        <Link
          to="/projetos"
          className={`text-sm font-medium ${colors.text} hover:underline`}
        >
          Ver todos
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {projects.map((project) => (
          <div key={project.id} className="relative">
            <ProjectCard project={project} currentUserId={user?.id} />
            <div className="absolute top-3 right-3">
              <ReportButton type="project" id={project.id} variant="ghost" size="sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
