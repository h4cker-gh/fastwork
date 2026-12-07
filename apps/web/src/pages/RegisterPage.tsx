// Made by Hexo
import { formatCpf, formatPhone, registerSchema } from "@fastwork/shared";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { AuthLayout } from "../components/layout/AuthLayout";
import { ApiError } from "../lib/api";
import { useAuth } from "../features/auth/AuthContext";
import { showToast } from "../components/ui/Toast";
import { User, Mail, Lock, ArrowRight, Phone, IdCard } from "lucide-react";

type RegisterForm = {
  name: string;
  email: string;
  phone: string;
  cpf: string;
  password: string;
  passwordConfirmation: string;
};

type FieldErrors = Partial<Record<keyof RegisterForm, string>>;

const initialForm: RegisterForm = {
  name: "",
  email: "",
  phone: "",
  cpf: "",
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
        phone: errors.phone?.[0],
        cpf: errors.cpf?.[0],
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
        {/* Name Field */}
        <div className="space-y-2">
          <Input
            id="name"
            label="Nome completo"
            type="text"
            autoComplete="name"
            placeholder="Seu nome"
            icon={<User aria-hidden="true" />}
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            error={fieldErrors.name}
            required
          />
        </div>

        {/* Email Field */}
        <div className="space-y-2">
          <Input
            id="register-email"
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="voce@exemplo.com"
            icon={<Mail aria-hidden="true" />}
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            error={fieldErrors.email}
            required
          />
        </div>

        {/* Phone Field */}
        <div className="space-y-2">
          <Input
            id="phone"
            label="Telefone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="(11) 91234-5678"
            icon={<Phone aria-hidden="true" />}
            value={form.phone}
            onChange={(event) => updateField("phone", formatPhone(event.target.value))}
            error={fieldErrors.phone}
            hint="Informe o DDD."
            maxLength={15}
            required
          />
        </div>

        {/* CPF Field */}
        <div className="space-y-2">
          <Input
            id="cpf"
            label="CPF"
            type="text"
            autoComplete="off"
            inputMode="numeric"
            placeholder="000.000.000-00"
            icon={<IdCard aria-hidden="true" />}
            value={form.cpf}
            onChange={(event) => updateField("cpf", formatCpf(event.target.value))}
            error={fieldErrors.cpf}
            maxLength={14}
            required
          />
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <Input
            id="password"
            label="Senha"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            icon={<Lock aria-hidden="true" />}
            value={form.password}
            onChange={(event) => updateField("password", event.target.value)}
            error={fieldErrors.password}
            hint="Use pelo menos 8 caracteres."
            required
            showPasswordToggle
          />
        </div>

        {/* Password Confirmation Field */}
        <div className="space-y-2">
          <Input
            id="passwordConfirmation"
            label="Confirmar senha"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            icon={<Lock aria-hidden="true" />}
            value={form.passwordConfirmation}
            onChange={(event) => updateField("passwordConfirmation", event.target.value)}
            error={fieldErrors.passwordConfirmation}
            required
            showPasswordToggle
          />
        </div>

        {/* Form error message */}
        {formError && <Alert variant="error">{formError}</Alert>}

        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
          isLoading={isSubmitting}
        >
          Criar conta
          <ArrowRight className="h-4 w-4 ml-2" aria-hidden="true" />
        </Button>
      </form>
    </AuthLayout>
  );
}
