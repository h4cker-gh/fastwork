import { useQuery } from "@tanstack/react-query";
import type { PublicProfile } from "@fastwork/shared";
import { UserX } from "lucide-react";
import { useParams } from "react-router-dom";
import { Avatar } from "../components/ui/Avatar";
import { ButtonLink } from "../components/ui/Button";
import { DetailSkeleton } from "../components/ui/DetailSkeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { useAuth } from "../features/auth/AuthContext";
import { ApiError, apiRequest } from "../lib/api";
import { formatMemberSince } from "../lib/formatters";

function roleLabel(role: PublicProfile["role"]): string {
  return role === "ADMIN" ? "Administrador" : "Membro";
}

/** Read-only profile page visible to any visitor. */
export function PublicProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user: viewer } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ["profile", id],
    queryFn: async () => {
      const result = await apiRequest<{ user: PublicProfile }>(`/users/${id}`);
      return result.user;
    },
    enabled: Boolean(id),
    retry: false,
  });

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!data) {
    const isNotFound = error instanceof ApiError && error.status === 404;

    return (
      <EmptyState
        icon={UserX}
        title={isNotFound || !error ? "Perfil não encontrado" : "Não foi possível carregar este perfil"}
        description={
          isNotFound || !error
            ? "O endereço pode estar incorreto ou o perfil não existe mais."
            : "Tente novamente em alguns instantes."
        }
        action={
          <ButtonLink to="/projetos" variant="secondary" size="sm">
            Explorar projetos
          </ButtonLink>
        }
      />
    );
  }

  const profile = data;
  const bio = profile.bio?.trim();
  const isOwnProfile = viewer?.id === profile.id;

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border bg-gradient-to-r from-primary/10 via-surface/40 to-brand/10 px-5 py-6 sm:px-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar name={profile.name} src={profile.avatarUrl} size="xl" />

            <div className="min-w-0">
              <h1 className="break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {profile.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {roleLabel(profile.role)} · {formatMemberSince(profile.createdAt)}
              </p>
            </div>

            {isOwnProfile && (
              <ButtonLink to="/perfil" size="sm" className="sm:ml-auto">
                Editar perfil
              </ButtonLink>
            )}
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Bio
            </h2>
            <p
              className={`mt-3 whitespace-pre-line break-words text-sm leading-7 ${
                bio ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              {bio || "Este perfil ainda não tem uma bio."}
            </p>
          </div>

          <div className="rounded-xl bg-surface p-4 ring-1 ring-inset ring-border">
            <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Habilidades
            </h2>
            {profile.skills.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <li
                    key={skill}
                    className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary ring-1 ring-inset ring-primary/20"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Nenhuma habilidade informada ainda.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
