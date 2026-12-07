// Made by Hexo
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState, type FormEvent, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Textarea } from "../../../components/ui/Textarea";
import { ApiError, apiRequest } from "../../../lib/api";
import { PROJECT_FORM_CATEGORIES, PROJECT_PAGE_SIZE } from "../data";

type CategorySuggestion = {
  id: string;
  name: string;
  votes: number;
};

type CategorySuggestionsResponse = {
  categories: CategorySuggestion[];
};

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

const SUGGESTIONS_MAX = 5;

/** Project publication form with inline validation and API error mapping. */
export function ProjectForm({ onCreated }: ProjectFormProps) {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<ProjectFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [customCategoryInput, setCustomCategoryInput] = useState("");
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const { data: categorySuggestions, refetch: refetchCategories } = useQuery({
    queryKey: ["category-suggestions"],
    queryFn: async (): Promise<CategorySuggestion[]> => {
      const response = await apiRequest<CategorySuggestionsResponse>(
        "/projects/suggested-categories"
      );
      return response.categories;
    },
    initialData: [] as CategorySuggestion[],
  });

  const createCategory = useMutation({
    mutationFn: async (name: string) => {
      const response = await apiRequest<{ category: CategorySuggestion }>(
        "/categories",
        {
          method: "POST",
          body: { name },
        }
      );
      return response.category;
    },
    onSuccess: () => {
      void refetchCategories();
    },
  });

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

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setSuggestionsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function updateField(
    field: keyof typeof initialForm,
    value: string,
    errorField?: keyof ProjectFormErrors
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({
      ...current,
      [errorField ?? (field as keyof ProjectFormErrors)]: undefined,
    }));
    setFormError(null);
  }

  function handleCategorySelect(category: string) {
    setSelectedCategory(category);
    setShowCustomCategory(false);
    setCustomCategoryInput("");
    setSuggestionsOpen(false);
  }

  function handleCategoryKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && customCategoryInput.trim()) {
      event.preventDefault();
      createCategory.mutate(customCategoryInput.trim());
      setSelectedCategory(customCategoryInput.trim());
      setCustomCategoryInput("");
      setShowCustomCategory(false);
    }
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
    if (!selectedCategory) {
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

    // The input date is in YYYY-MM-DD format (no timezone).
    // We need to send it as an ISO string that preserves the date as the user selected it.
    // Using Date.prototype.toISOString() on a date created from "YYYY-MM-DD" will interpret
    // the date as UTC, which may shift when converted back to local timezone.
    // Instead, we construct the date explicitly and ensure it's at midnight in UTC.
    const [year, month, day] = form.deadline.split("-").map(Number);
    // Create date in UTC to avoid timezone shifts
    const deadlineIso = new Date(Date.UTC(year, month - 1, day)).toISOString();

    createProject.mutate({
      title: form.title.trim(),
      description: form.description.trim(),
      category: selectedCategory,
      budgetCents,
      deadline: deadlineIso,
    });
  }

  const filteredSuggestions = categorySuggestions?.filter((cat) =>
    cat.name.toLowerCase().includes(customCategoryInput.toLowerCase())
  );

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

      <div className="space-y-1.5" ref={suggestionsRef}>
        <label htmlFor="project-category" className="block text-sm font-medium text-foreground">
          Categoria
        </label>
        <div className="relative">
          <input
            id="project-category"
            type="text"
            value={selectedCategory}
            readOnly
            placeholder="Selecione ou digite uma categoria..."
            onClick={() => {
              if (!selectedCategory) {
                setShowCustomCategory(true);
              }
              setSuggestionsOpen(!suggestionsOpen);
            }}
            className="block h-11 w-full cursor-pointer rounded-xl border border-input bg-card px-3.5 text-sm text-foreground shadow-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <svg
              className="h-4 w-4 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>

          {showCustomCategory && (
            <div className="absolute z-10 mt-1 w-full rounded-xl border border-border bg-card shadow-lg">
              <div className="p-2">
                <input
                  type="text"
                  value={customCategoryInput}
                  onChange={(e) => setCustomCategoryInput(e.target.value)}
                  onKeyDown={handleCategoryKeyDown}
                  placeholder="Digite uma nova categoria..."
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                  autoFocus
                />
              </div>
              <div className="max-h-60 overflow-y-auto">
                {filteredSuggestions?.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.name)}
                    className="flex w-full items-center justify-between px-4 py-2 text-sm text-left hover:bg-primary/5"
                  >
                    <span>{cat.name}</span>
                    <span className="text-xs text-muted-foreground">{cat.votes} voto(s)</span>
                  </button>
                ))}
                {filteredSuggestions?.length === 0 && customCategoryInput && (
                  <button
                    type="button"
                    onClick={() => {
                      createCategory.mutate(customCategoryInput.trim());
                      handleCategorySelect(customCategoryInput.trim());
                    }}
                    className="flex w-full items-center justify-between px-4 py-2 text-sm text-left text-primary hover:bg-primary/5"
                  >
                    <span>
                      Criar categoria: {customCategoryInput}
                      {createCategory.isPending && " (salvando...)"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
        {errors.category && (
          <p id="project-category-error" className="text-xs font-medium text-danger">
            {errors.category}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Selecione uma categoria existente ou digite uma nova. Novas categorias precisam de votos
          para serem aprovadas.
        </p>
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
