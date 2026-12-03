import { MAX_BIO_LENGTH, updateProfileSchema, type AuthUser } from "@fastwork/shared";
import { useState, type FormEvent } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Textarea } from "../../../components/ui/Textarea";
import { ApiError, apiRequest } from "../../../lib/api";
import { addSkill, parseSkills } from "../skills";
import { SkillEditor } from "../SkillEditor";

type FieldErrors = Partial<Record<"name" | "bio" | "skills", string>>;

type ProfileFormProps = {
  user: AuthUser;
  updateUser: (user: AuthUser) => void;
};

/** Editable profile fields with shared schema validation and API error mapping. */
export function ProfileForm({ user, updateUser }: ProfileFormProps) {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio ?? "");
  const [skills, setSkills] = useState<string[]>(user.skills);
  const [skillDraft, setSkillDraft] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function resetForm() {
    setName(user.name);
    setBio(user.bio ?? "");
    setSkills(user.skills);
    setSkillDraft("");
    setFieldErrors({});
    setFormError(null);
    setSuccessMessage(null);
  }

  function applyApiFieldErrors(error: ApiError) {
    const next: FieldErrors = {};

    for (const [field, messages] of Object.entries(error.fields ?? {})) {
      if (messages?.length && (field === "name" || field === "bio" || field === "skills")) {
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

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold text-foreground">Editar perfil</h2>

      <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-5">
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
  );
}
