import type { AuthUser } from "@fastwork/shared";
import { Alert } from "../../../components/ui/Alert";
import { Avatar } from "../../../components/ui/Avatar";
import { Button } from "../../../components/ui/Button";
import { formatMemberSince } from "../../../lib/formatters";
import { useAvatarActions } from "../useAvatarActions";

type ProfileIdentityCardProps = {
  user: AuthUser;
  updateUser: (user: AuthUser) => void;
};

/** Avatar, identity summary, and photo upload controls. */
export function ProfileIdentityCard({ user, updateUser }: ProfileIdentityCardProps) {
  const avatar = useAvatarActions(updateUser);
  const roleLabel = user.role === "ADMIN" ? "Administrador" : "Membro";

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <Avatar name={user.name} src={user.avatarUrl} size="xl" />

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-semibold text-foreground">{user.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{roleLabel}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {formatMemberSince(user.createdAt)}
          </p>
          <p className="mt-2 break-all text-sm text-muted-foreground">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={avatar.fileInputRef}
            id="avatar-upload"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-label="Selecionar foto de perfil"
            className="sr-only"
            tabIndex={-1}
            onChange={avatar.handleChange}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            isLoading={avatar.isUploading}
            disabled={avatar.isRemoving}
            onClick={avatar.openFilePicker}
          >
            Trocar foto
          </Button>
          {user.avatarUrl && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              isLoading={avatar.isRemoving}
              disabled={avatar.isUploading}
              onClick={avatar.handleRemove}
            >
              Remover foto
            </Button>
          )}
        </div>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">PNG, JPEG ou WebP, até 2 MB.</p>

      {avatar.error && (
        <div className="mt-3">
          <Alert>{avatar.error}</Alert>
        </div>
      )}
      {avatar.success && (
        <div className="mt-3">
          <Alert variant="success">{avatar.success}</Alert>
        </div>
      )}
    </section>
  );
}
