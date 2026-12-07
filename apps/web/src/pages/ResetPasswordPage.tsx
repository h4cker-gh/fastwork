// Made by Hexo
import { resetPasswordSchema } from "@fastwork/shared";
import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { Alert } from "../components/ui/Alert";
import { Button, ButtonLink } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { AuthLayout } from "../components/layout/AuthLayout";
import { ApiError, apiRequest } from "../lib/api";

type ResetForm = {
  password: string;
  passwordConfirmation: string;
};

type FieldErrors = Partial<Record<keyof ResetForm, string>>;

/** Creates a new password from a valid reset token. */
export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [form, setForm] = useState<ResetForm>({ password: "", passwordConfirmation: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReset, setIsReset] = useState(false);

  function updateField(field: keyof ResetForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setErrorMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const parsed = resetPasswordSchema.safeParse({ ...form, token });

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;

      setFieldErrors({
        password: errors.password?.[0],
        passwordConfirmation: errors.passwordConfirmation?.[0],
      });
      setErrorMessage(errors.token?.[0] ?? null);
      return;
    }

    setIsSubmitting(true);

    try {
      await apiRequest("/auth/reset-password", {
        method: "POST",
        body: parsed.data,
      });
      setIsReset(true);
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : "Não foi possível redefinir a senha. Tente novamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const footer = (
    <Link
      to="/entrar"
      className="inline-flex items-center gap-1.5 font-semibold text-primary transition-colors hover:text-primary/90"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Voltar para o login
    </Link>
  );

  if (!token) {
    return (
      <AuthLayout
        title="Link inválido."
        subtitle="Este link de recuperação não possui um token válido."
        footer={footer}
      >
        <div className="space-y-5">
          <Alert>
            O link de recuperação está incompleto ou expirou. Solicite um novo e-mail para continuar.
          </Alert>
          <ButtonLink to="/recuperar-senha" className="w-full">
            Solicitar novo link
          </ButtonLink>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Criar nova senha."
      subtitle="Escolha uma senha forte com pelo menos 8 caracteres."
      footer={footer}
    >
      {isReset ? (
        <div className="space-y-5">
          <Alert variant="success">
            Senha redefinida com sucesso. Você já pode entrar com a nova senha.
          </Alert>
          <ButtonLink to="/entrar" className="w-full">
            Ir para o login
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <Input
            id="new-password"
            label="Nova senha"
            type="password"
            autoComplete="new-password"
            placeholder="Crie uma nova senha"
            icon={<Lock aria-hidden="true" />}
            value={form.password}
            onChange={(event) => updateField("password", event.target.value)}
            error={fieldErrors.password}
            hint="Use pelo menos 8 caracteres."
            required
            showPasswordToggle
          />

          <Input
            id="new-password-confirmation"
            label="Confirmar nova senha"
            type="password"
            autoComplete="new-password"
            placeholder="Repita a nova senha"
            icon={<Lock aria-hidden="true" />}
            value={form.passwordConfirmation}
            onChange={(event) => updateField("passwordConfirmation", event.target.value)}
            error={fieldErrors.passwordConfirmation}
            required
            showPasswordToggle
          />

          {errorMessage && <Alert>{errorMessage}</Alert>}

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Redefinir senha
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
