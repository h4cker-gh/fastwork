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
      return response.items.filter((project) => project.status === status);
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

  if (projects.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        </div>
        <Link
          to="/projetos"
          className="text-sm font-medium text-primary hover:underline"
        >
          Ver todos
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
