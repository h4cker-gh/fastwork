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
          ? error.message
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
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            E-mail
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="voce@exemplo.com"
              value={form.email}
              onChange={(event) =>
                setForm((current) => ({ ...current, email: event.target.value }))
              }
              required
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            Senha
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Sua senha"
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
              required
              className="pl-10"
            />
          </div>
        </div>

        {errorMessage && <Alert>{errorMessage}</Alert>}

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Entrar
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>
    </AuthLayout>
  );
}
