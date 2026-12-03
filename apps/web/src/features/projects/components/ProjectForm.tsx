import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Textarea } from "../../../components/ui/Textarea";
import { ApiError, apiRequest } from "../../../lib/api";
import { PROJECT_FORM_CATEGORIES } from "../data";

type ProjectFormErrors = Partial<
  Record<"title" | "description" | "category" | "budgetCents" | "deadline", string>
>;

type ProjectFormProps = {
  onCreated: (projectId: string) => void;
};

const initialForm = {
  title: "",
  description: "",
  category: "",
  budgetReais: "",
  deadline: "",
};

/** Project publication form with inline validation and API error mapping. */
export function ProjectForm({ onCreated }: ProjectFormProps) {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<ProjectFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const createProject = useMutation({
    mutationFn: async (input: {
      title: string;
      description: string;
      category: string;
      budgetCents: number;
      deadline: string;
    }) => {
      const response = await apiRequest<{ project: { id: string } }>("/projects", {
        method: "POST",
        body: input,
      });
      return response.project;
    },
    onSuccess: (project) => onCreated(project.id),
    onError: (error) => {
      if (error instanceof ApiError) {
        setFormError(error.message);
        setErrors((error.fields as ProjectFormErrors | undefined) ?? {});
      } else {
        setFormError("Não foi possível publicar o projeto.");
      }
    },
  });

  function updateField(
    field: keyof typeof initialForm,
    value: string,
    errorField?: keyof ProjectFormErrors,
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({
      ...current,
      [errorField ?? (field as keyof ProjectFormErrors)]: undefined,
    }));
    setFormError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const budgetReais = Number.parseFloat(form.budgetReais.replace(",", "."));
    const budgetCents = Math.round(budgetReais * 100);
    const nextErrors: ProjectFormErrors = {};

    if (form.title.trim().length < 5) {
      nextErrors.title = "Título deve ter pelo menos 5 caracteres.";
    }
    if (form.description.trim().length < 20) {
      nextErrors.description = "Descrição deve ter pelo menos 20 caracteres.";
    }
    if (!form.category) {
      nextErrors.category = "Informe a categoria.";
    }
    if (!Number.isFinite(budgetCents) || budgetCents < 100) {
      nextErrors.budgetCents = "Orçamento mínimo de R$ 1,00.";
    }
    if (!form.deadline) {
      nextErrors.deadline = "Informe o prazo.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    createProject.mutate({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      budgetCents,
      deadline: new Date(form.deadline).toISOString(),
    });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <Input
        label="Título"
        placeholder="Ex: Criação de landing page para restaurante"
        value={form.title}
        onChange={(event) => updateField("title", event.target.value)}
        error={errors.title}
        maxLength={120}
      />

      <div className="space-y-1.5">
        <label htmlFor="project-category" className="block text-sm font-medium text-foreground">
          Categoria
        </label>
        <select
          id="project-category"
          value={form.category}
          onChange={(event) => updateField("category", event.target.value)}
          aria-invalid={errors.category ? true : undefined}
          aria-describedby={errors.category ? "project-category-error" : undefined}
          className="block h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm text-foreground shadow-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
        >
          <option value="">Selecione uma categoria</option>
          {PROJECT_FORM_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {errors.category && (
          <p id="project-category-error" className="text-xs font-medium text-danger">
            {errors.category}
          </p>
        )}
      </div>

      <Textarea
        label="Descrição"
        placeholder="Descreva em detalhes o que precisa, o escopo do trabalho, tecnologias desejadas etc."
        rows={7}
        value={form.description}
        onChange={(event) => updateField("description", event.target.value)}
        error={errors.description}
        hint={`${form.description.length}/5000 caracteres`}
        maxLength={5000}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Orçamento (R$)"
          type="number"
          min={1}
          step="0.01"
          placeholder="Ex: 2500"
          value={form.budgetReais}
          onChange={(event) => updateField("budgetReais", event.target.value, "budgetCents")}
          error={errors.budgetCents}
          hint="Valor total em reais."
        />
        <Input
          label="Prazo de entrega"
          type="date"
          value={form.deadline}
          onChange={(event) => updateField("deadline", event.target.value)}
          error={errors.deadline}
        />
      </div>

      {formError && <Alert>{formError}</Alert>}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={createProject.isPending}>
          Publicar projeto
        </Button>
      </div>
    </form>
  );
}
