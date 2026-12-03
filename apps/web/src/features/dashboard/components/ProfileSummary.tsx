import type { AuthUser } from "@fastwork/shared";
import { Avatar } from "../../../components/ui/Avatar";
import { ButtonLink } from "../../../components/ui/Button";

type ProfileSummaryProps = {
  user: AuthUser;
};

/** Compact profile preview with bio and a capped skill list. */
export function ProfileSummary({ user }: ProfileSummaryProps) {
  const roleLabel = user.role === "ADMIN" ? "Administrador" : "Membro";
  const skills = user.skills.slice(0, 8);

  return (
    <section className="rounded-2xl border border-border bg-card px-5 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={user.name} src={user.avatarUrl} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-foreground">{user.name}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            <span className="mt-1.5 inline-flex rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-soft-foreground">
              {roleLabel}
            </span>
          </div>
        </div>
        <ButtonLink to="/perfil" size="sm" className="shrink-0">
          Abrir perfil
        </ButtonLink>
      </div>

      {user.bio?.trim() && (
        <p className="mt-5 max-w-3xl whitespace-pre-line text-sm leading-6 text-muted-foreground">
          {user.bio}
        </p>
      )}

      {skills.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Habilidades">
          {skills.map((skill) => (
            <li
              key={skill}
              className="inline-flex max-w-full items-center truncate rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-foreground ring-1 ring-inset ring-border"
            >
              {skill}
            </li>
          ))}
          {user.skills.length > skills.length && (
            <li className="inline-flex items-center rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-muted-foreground ring-1 ring-inset ring-border">
              +{user.skills.length - skills.length}
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
