import { useQuery } from "@tanstack/react-query";
import type { PublicProfile } from "@fastwork/shared";
import { ArrowLeft, UserX } from "lucide-react";
import { useParams } from "react-router-dom";
import { Avatar } from "../components/ui/Avatar";
import { Button, ButtonLink } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PageBackground } from "../components/ui/PageBackground";
import { PageLoader } from "../components/ui/PageLoader";
import { useAuth } from "../features/auth/AuthContext";
import { ApiError, apiRequest } from "../lib/api";

const memberSinceFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});

function formatMemberSince(value: string): string {
  return `Membro desde ${memberSinceFormatter.format(new Date(value))}`;
}

function getRoleLabel(role: PublicProfile["role"]): string {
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
    return <PageLoader />;
  }

  if (!data) {
    const isNotFound = error instanceof ApiError && error.status === 404;

    return (
      <PageBackground>
        <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-6">
          <EmptyState
            icon={UserX}
            title={isNotFound || !error ? "Perfil não encontrado." : "Não foi possível carregar este perfil."}
            description={isNotFound || !error ? "O endereço pode estar incorreto ou o perfil não existe mais." : "Tente novamente em alguns instantes."}
            action={
              <ButtonLink to="/" variant="secondary" size="sm">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Voltar para o início
              </ButtonLink>
            }
          />
        </div>
      </PageBackground>
    );
  }

  const profile = data;
  const isOwnProfile = viewer?.id === profile.id;
  const bio = profile.bio?.trim();

  return (
    <PageBackground>
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Profile card */}
        <div className="overflow-hidden rounded-2xl border border-border/60 bg-surface/40 shadow-sm">
          {/* Banner header */}
          <div className="border-b border-border/60 bg-gradient-to-r from-indigo-500/10 via-surface/60 to-violet-500/10 px-6 py-8 sm:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar name={profile.name} src={profile.avatarUrl} size="xl" />

              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {profile.name}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">{getRoleLabel(profile.role)}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {formatMemberSince(profile.createdAt)}
                </p>
              </div>

              {isOwnProfile && (
                <ButtonLink to="/perfil" size="sm" className="sm:ml-auto">
                  Editar perfil
                </ButtonLink>
              )}
            </div>
          </div>

          {/* Profile details */}
          <div className="space-y-6 px-6 py-6 sm:px-8">
            {/* Bio */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Bio
              </h2>
              <p
                className={`mt-2 whitespace-pre-line text-sm leading-6 ${
                  bio ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {bio || "Este perfil ainda não tem uma bio."}
              </p>
            </div>

            {/* Skills */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Habilidades
              </h2>
              {profile.skills.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <li
                      key={skill}
                      className="inline-flex items-center rounded-full bg-indigo-500/10 px-3 py-1 text-sm font-medium text-indigo-300 ring-1 ring-inset ring-indigo-500/20"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  Nenhuma habilidade informada ainda.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageBackground>
  );
}
