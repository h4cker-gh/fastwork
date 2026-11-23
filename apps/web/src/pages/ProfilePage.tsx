import { MAX_BIO_LENGTH, updateProfileSchema, type AuthUser } from "@fastwork/shared";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Alert } from "../components/ui/Alert";
import { Avatar } from "../components/ui/Avatar";
import { Button, ButtonLink } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { PageBackground } from "../components/ui/PageBackground";
import { PageHeader } from "../components/ui/PageHeader";
import { Textarea } from "../components/ui/Textarea";
import { useAuth } from "../features/auth/AuthContext";
import { SkillEditor } from "../features/profile/SkillEditor";
import { addSkill, parseSkills } from "../features/profile/skills";
import { ApiError, apiRequest } from "../lib/api";

const ALLOWED_AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const memberSinceFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});

type FieldErrors = Partial<Record<"name" | "bio" | "skills", string>>;

function formatMemberSince(value: string): string {
  return `Membro desde ${memberSinceFormatter.format(new Date(value))}`;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

/** Signed-in page for viewing and editing the user profile. */
export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user?.name ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [skills, setSkills] = useState<string[]>(user?.skills ?? []);
  const [skillDraft, setSkillDraft] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarSuccess, setAvatarSuccess] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isRemovingAvatar, setIsRemovingAvatar] = useState(false);

  if (!user) {
    return null;
  }

  const roleLabel = user.role === "ADMIN" ? "Administrador" : "Membro";
  const currentUser = user;

  function resetForm() {
    setName(currentUser.name);
    setBio(currentUser.bio ?? "");
    setSkills(currentUser.skills);
    setSkillDraft("");
    setFieldErrors({});
    setFormError(null);
    setSuccessMessage(null);
  }

  function applyApiFieldErrors(error: ApiError) {
    const next: FieldErrors = {};

    for (const [field, messages] of Object.entries(error.fields ?? {})) {
      if (!messages?.length) {
        continue;
      }

      if (field === "name" || field === "bio" || field === "skills") {
        next[field] = messages.join(" ");
      }
    }

    setFieldErrors(next);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);
    setFieldErrors({});

    const pendingSkills = parseSkills(skillDraft).reduce(
      (current, skill) => addSkill(current, skill),
      skills,
    );
    const parsed = updateProfileSchema.safeParse({ name, bio, skills: pendingSkills });

    if (!parsed.success) {
      const next: FieldErrors = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];

        if (field === "name" || field === "bio" || field === "skills") {
          next[field] ??= issue.message;
        }
      }

      setFieldErrors(next);
      setFormError("Verifique os campos destacados.");
      return;
    }

    setIsSaving(true);

    try {
      const result = await apiRequest<{ user: AuthUser }>("/users/me", {
        method: "PATCH",
        body: parsed.data,
      });

      updateUser(result.user);
      setName(result.user.name);
      setBio(result.user.bio ?? "");
      setSkills(result.user.skills);
      setSkillDraft("");
      setSuccessMessage("Perfil atualizado com sucesso.");
    } catch (error) {
      if (error instanceof ApiError) {
        applyApiFieldErrors(error);
        setFormError(error.message);
      } else {
        setFormError("Não foi possível salvar o perfil.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setAvatarError(null);
    setAvatarSuccess(null);

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setAvatarError("Selecione uma imagem PNG, JPEG ou WebP.");
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("A imagem deve ter no máximo 2 MB.");
      return;
    }

    setIsUploadingAvatar(true);

    try {
      const result = await apiRequest<{ user: AuthUser }>("/users/me/avatar", {
        method: "POST",
        body: file,
      });

      updateUser(result.user);
      setAvatarSuccess("Foto de perfil atualizada.");
    } catch (error) {
      setAvatarError(getErrorMessage(error, "Não foi possível enviar a imagem."));
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  async function handleRemoveAvatar() {
    setAvatarError(null);
    setAvatarSuccess(null);
    setIsRemovingAvatar(true);

    try {
      const result = await apiRequest<{ user: AuthUser }>("/users/me/avatar", {
        method: "DELETE",
      });

      updateUser(result.user);
      setAvatarSuccess("Foto de perfil removida.");
    } catch (error) {
      setAvatarError(getErrorMessage(error, "Não foi possível remover a imagem."));
    } finally {
      setIsRemovingAvatar(false);
    }
  }

  return (
    <PageBackground>
      <div className="mx-auto max-w-5xl space-y-8">
        <PageHeader
          title="Seu perfil"
          subtitle="Atualize como você aparece para outros usuários do Fastwork."
          action={
            <ButtonLink to={`/perfil/${user.id}`} variant="secondary" size="sm">
              Ver perfil público
            </ButtonLink>
          }
        />

        {/* Avatar section */}
        <section className="rounded-2xl border border-border/60 bg-surface/40 p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <Avatar name={user.name} src={user.avatarUrl} size="xl" />

            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-semibold text-foreground">{user.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{roleLabel}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {formatMemberSince(user.createdAt)}
              </p>
              <p className="mt-2 break-all text-sm text-muted-foreground">{user.email}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                id="avatar-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                aria-label="Selecionar foto de perfil"
                className="sr-only"
                tabIndex={-1}
                onChange={handleAvatarChange}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                isLoading={isUploadingAvatar}
                disabled={isRemovingAvatar}
                onClick={() => fileInputRef.current?.click()}
              >
                Trocar foto
              </Button>
              {user.avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  isLoading={isRemovingAvatar}
                  disabled={isUploadingAvatar}
                  onClick={handleRemoveAvatar}
                >
                  Remover foto
                </Button>
              )}
            </div>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">PNG, JPEG ou WebP, até 2 MB.</p>

          {avatarError && (
            <div className="mt-3">
              <Alert>{avatarError}</Alert>
            </div>
          )}

          {avatarSuccess && (
            <div className="mt-3">
              <Alert variant="success">{avatarSuccess}</Alert>
            </div>
          )}
        </section>

        {/* Edit form */}
        <section className="rounded-2xl border border-border/60 bg-surface/40 p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-semibold text-foreground">Editar perfil</h2>

          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
            <Input
              label="Nome"
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={fieldErrors.name}
              maxLength={80}
              autoComplete="name"
              required
            />

            <Textarea
              label="Bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              error={fieldErrors.bio}
              hint={`${bio.length}/${MAX_BIO_LENGTH} caracteres`}
              maxLength={MAX_BIO_LENGTH}
              placeholder="Conte em poucas palavras o que você faz."
            />

            <SkillEditor
              value={skills}
              onChange={setSkills}
              draft={skillDraft}
              onDraftChange={setSkillDraft}
              error={fieldErrors.skills}
            />

            {formError && <Alert>{formError}</Alert>}
            {successMessage && <Alert variant="success">{successMessage}</Alert>}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={resetForm} disabled={isSaving}>
                Cancelar
              </Button>
              <Button type="submit" isLoading={isSaving}>
                Salvar alterações
              </Button>
            </div>
          </form>
        </section>
      </div>
    </PageBackground>
  );
}
