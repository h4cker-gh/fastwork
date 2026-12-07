// Made by Hexo
import { forgotPasswordSchema } from "@fastwork/shared";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { Alert } from "../components/ui/Alert";
import { Button, ButtonLink } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { AuthLayout } from "../components/layout/AuthLayout";
import { ApiError, apiRequest } from "../lib/api";

/** Requests a password reset link by email. */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const parsed = forgotPasswordSchema.safeParse({ email });

    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Informe um e-mail válido.");
      return;
    }

    setIsSubmitting(true);

    try {
      await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: parsed.data,
      });
      setIsSent(true);
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : "Não foi possível enviar o e-mail. Tente novamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Recuperar senha."
      subtitle="Informe o e-mail da sua conta e enviaremos um link para criar uma nova senha."
      footer={
        <Link
          to="/entrar"
          className="inline-flex items-center gap-1.5 font-semibold text-primary transition-colors hover:text-primary/90"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar para o login
        </Link>
      }
    >
      {isSent ? (
        <div className="space-y-5">
          <Alert variant="success">
            Se este e-mail estiver cadastrado, enviaremos as instruções de recuperação em instantes.
            Confira também a caixa de spam.
          </Alert>
          <ButtonLink to="/entrar" variant="secondary" className="w-full">
            Voltar para o login
          </ButtonLink>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <Input
            id="forgot-email"
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="voce@exemplo.com"
            icon={<Mail aria-hidden="true" />}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrorMessage(null);
            }}
            required
          />

          {errorMessage && <Alert>{errorMessage}</Alert>}

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Enviar link de recuperação
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
