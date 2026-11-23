// Made by Hexo
import { registerSchema } from "@fastwork/shared";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { AuthLayout } from "../components/layout/AuthLayout";
import { ApiError } from "../lib/api";
import { useAuth } from "../features/auth/AuthContext";
import { showToast } from "../components/ui/Toast";
import { User, Mail, Lock, ArrowRight } from "lucide-react";

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
};

type FieldErrors = Partial<Record<keyof RegisterForm, string>>;

const initialForm: RegisterForm = {
  name: "",
  email: "",
  password: "",
  passwordConfirmation: "",
};

/** Account creation screen for clients and freelancers. */
export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<RegisterForm>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof RegisterForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = registerSchema.safeParse(form);

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;

      setFieldErrors({
        name: errors.name?.[0],
        email: errors.email?.[0],
        password: errors.password?.[0],
        passwordConfirmation: errors.passwordConfirmation?.[0],
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await register(parsed.data);
      navigate("/painel", { replace: true });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Não foi possível criar sua conta. Tente novamente.";
      if (error instanceof ApiError && error.code === "EMAIL_IN_USE") {
        setFieldErrors((current) => ({ ...current, email: message }));
      } else {
        setFormError(message);
        showToast({ variant: "error", title: "Erro na criação da conta", description: message });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputBase = "pl-10";

  return (
    <AuthLayout
      title="Crie sua conta."
      subtitle="Publique projetos ou encontre trabalhos com pagamento protegido."
      footer={
        <p className="text-sm text-muted-foreground">
          Já tem uma conta?{" "}
          <Link
            to="/entrar"
            className="font-semibold text-primary hover:text-primary/90 transition-colors"
          >
            Entrar
          </Link>
        </p>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium text-foreground">
            Nome completo
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Seu nome"
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              error={fieldErrors.name}
              required
              className={inputBase}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="register-email" className="text-sm font-medium text-foreground">
            E-mail
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="voce@exemplo.com"
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              error={fieldErrors.email}
              required
              className={inputBase}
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
              autoComplete="new-password"
              placeholder="Crie uma senha"
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              error={fieldErrors.password}
              hint="Use pelo menos 8 caracteres."
              required
              className={inputBase}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="passwordConfirmation" className="text-sm font-medium text-foreground">
            Confirmar senha
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              id="passwordConfirmation"
              type="password"
              autoComplete="new-password"
              placeholder="Repita a senha"
              value={form.passwordConfirmation}
              onChange={(event) => updateField("passwordConfirmation", event.target.value)}
              error={fieldErrors.passwordConfirmation}
              required
              className={inputBase}
            />
          </div>
        </div>

        {formError && <Alert>{formError}</Alert>}

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Criar conta
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>
    </AuthLayout>
  );
}
