// Made by Hexo
import { loginSchema } from "@fastwork/shared";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { AuthLayout } from "../components/layout/AuthLayout";
import { ApiError } from "../lib/api";
import { useAuth } from "../features/auth/AuthContext";
import { showToast } from "../components/ui/Toast";
import { Mail, Lock, ArrowRight } from "lucide-react";

type LocationState = {
  from?: string;
};

/** Email and password sign-in screen. */
export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const parsed = loginSchema.safeParse(form);

    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Revise os dados informados.");
      return;
    }

    setIsSubmitting(true);

    try {
      await login(parsed.data);

      const from = (location.state as LocationState | null)?.from;
      const redirectTo = from?.startsWith("/") ? from : "/painel";

      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.getHumanReadableMessage()
          : "Não foi possível entrar. Tente novamente.";
      setErrorMessage(message);
      showToast({ variant: "error", title: "Erro no login", description: message });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Bem-vindo de volta."
      subtitle="Entre na sua conta para acompanhar projetos, propostas e pagamentos."
      footer={
        <p className="text-sm text-muted-foreground">
          Ainda não tem uma conta?{" "}
          <Link
            to="/cadastrar"
            className="font-semibold text-primary hover:text-primary/90 transition-colors"
          >
            Criar conta grátis
          </Link>
        </p>
      }
    >
      <form className="space-y-6" onSubmit={handleSubmit} noValidate>
        {/* E-mail Field */}
        <div className="space-y-2">
          <Input
            id="email"
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="voce@exemplo.com"
            icon={<Mail aria-hidden="true" />}
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
            required
          />
          {errorMessage && (
            <p className="text-xs text-destructive">{errorMessage}</p>
          )}
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <Input
            id="password"
            label="Senha"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            icon={<Lock aria-hidden="true" />}
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({ ...current, password: event.target.value }))
            }
            required
            showPasswordToggle
          />
          {errorMessage && (
            <p className="text-xs text-destructive">{errorMessage}</p>
          )}
        </div>

        {/* Forgot password link */}
        <div className="text-right">
          <Link
            to="/recuperar-senha"
            className="text-sm font-medium text-primary hover:text-primary/90 transition-colors block"
          >
            Esqueci minha senha
          </Link>
        </div>

        {/* Global error message */}
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
          isLoading={isSubmitting}
        >
          Entrar
          <ArrowRight className="h-4 w-4 ml-2" aria-hidden="true" />
        </Button>
      </form>
    </AuthLayout>
  );
}
