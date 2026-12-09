import { useQuery } from "@tanstack/react-query";
import { FileQuestion, UserRound } from "lucide-react";
import { useParams } from "react-router-dom";
import { Avatar } from "../components/ui/Avatar";
import { DetailSkeleton } from "../components/ui/DetailSkeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { useAuth } from "../features/auth/AuthContext";
import { ReportButton } from "../features/reporting/components/ReportButton";
import { apiRequest } from "../lib/api";
import { formatCents, formatDate, formatMemberSince } from "../lib/formatters";

type PublicProfile = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: string;
  createdAt: string;
  bio: string | null;
  skills: Array<{ name: string }>;
  completedProjects: number;
  totalEarningsCents: number;
};

/** Public profile page for viewing user profiles. */
export function PublicProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const { data: profile, isLoading, error, refetch } = useQuery({
    queryKey: ["publicProfile", id],
    queryFn: async () => {
      const response = await apiRequest<{ user: PublicProfile }>(`/users/${id}`);
      console.log("PublicProfilePage: queryFn response =", response);
      return response.user;
    },
    enabled: Boolean(id),
  });

  console.log("PublicProfilePage: data =", profile, "isLoading =", isLoading, "error =", error);

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (error || !profile) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Perfil não encontrado"
        description={
          error instanceof Error
            ? error.message
            : "O endereço pode estar incorreto ou o perfil foi removido."
        }
        action={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            onClick={() => void refetch()}
          >
            Tentar novamente
          </button>
        }
      />
    );
  }

  const isCurrentUser = user?.id === profile.id;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-6">
      {/* Profile Header */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar name={profile.name} src={profile.avatarUrl} size="xl" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-2xl font-bold text-foreground sm:text-3xl">
              {profile.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {profile.role === "ADMIN" ? "Administrador" : "Membro"}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Membro desde {formatMemberSince(profile.createdAt)}
            </p>
            <p className="mt-2 break-all text-sm text-muted-foreground">{profile.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ReportButton type="profile" id={profile.id} variant="ghost" size="sm" />
            {isCurrentUser && (
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                onClick={() => window.location.href = "/perfil"}
              >
                Editar perfil
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Profile Stats */}
      {profile.bio ? (
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          {profile.bio && (
            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
              {profile.bio}
            </p>
          )}
        </section>
      ) : null}

      {/* Skills */}
      {profile.skills.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-foreground">Habilidades</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <span
                key={skill.name}
                className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted-foreground ring-1 ring-inset ring-border"
              >
                {skill.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Activity Stats */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Atividade</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-surface p-4">
            <p className="text-xs text-muted-foreground">Projetos concluídos</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-foreground">
              {profile.completedProjects}
            </p>
          </div>
          <div className="rounded-xl bg-surface p-4">
            <p className="text-xs text-muted-foreground">Ganhos totais</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-primary">
              {formatCents(profile.totalEarningsCents)}
            </p>
          </div>
          <div className="rounded-xl bg-surface p-4">
            <p className="text-xs text-muted-foreground">Taxa de sucesso</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-foreground">
              {profile.completedProjects > 0 ? "100%" : "-"}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
