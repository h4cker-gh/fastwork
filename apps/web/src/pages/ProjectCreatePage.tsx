import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { PercentageLoader } from "../components/ui/PercentageLoader";
import { Textarea } from "../components/ui/Textarea";
import { useAuth } from "../features/auth/AuthContext";
import { ApiError, apiRequest } from "../lib/api";

type CreateProjectInput = {
  title: string;
  description: string;
  category: string;
  budgetCents: number;
  deadline: string;
};

type FormErrors = Partial<Record<"title" | "description" | "category" | "budgetCents" | "deadline", string>>;

const categories = [
  "Design",
  "Desenvolvimento Web",
  "Mobile",
  "Redação",
  "Tradução",
  "Marketing",
  "Vídeo",
  "Áudio",
  "Outro",
];

export function ProjectCreatePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [submitProgress, setSubmitProgress] = useState<number | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [budgetCents, setBudgetCents] = useState("");
  const [deadline, setDeadline] = useState("");

  const createProject = useMutation<{ project: { id: string } }, unknown, CreateProjectInput, { interval: ReturnType<typeof setInterval> }>({
    mutationFn: async (input: CreateProjectInput) => {
      const resp = await apiRequest<{ project: { id: string } }>(
        "/projects",
        { method: "POST", body: input },
      );
      return resp;
    },
    onMutate: () => {
      setSubmitProgress(0);
      const interval = setInterval(() => {
        setSubmitProgress((prev) => {
          if (prev === undefined || prev >= 90) return prev;
          return prev + 10;
        });
      }, 400);
      return { interval };
    },
    onSuccess: (data) => {
      setSubmitProgress(undefined);
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      navigate(`/projetos/${data.project.id}`);
    },
    onError: (error) => {
      setSubmitProgress(undefined);
      if (error instanceof ApiError && error.fields) {
        setFormErrors(error.fields as FormErrors);
      }
    },
    onSettled: (_data, _error, context) => {
      setSubmitProgress(undefined);
      const interval = (context as unknown as { interval: ReturnType<typeof setInterval> })?.interval;
      if (interval) clearInterval(interval);
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors: FormErrors = {};

    if (title.trim().length < 5) errors.title = "Título deve ter pelo menos 5 caracteres.";
    if (description.trim().length < 20) errors.description = "Descrição deve ter pelo menos 20 caracteres.";
    if (!category) errors.category = "Informe a categoria.";
    const budget = parseInt(budgetCents, 10);
    if (!budgetCents || isNaN(budget) || budget < 100) errors.budgetCents = "Orçamento mínimo de R$ 1,00.";
    if (!deadline) errors.deadline = "Informe o prazo.";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    createProject.mutate({
      title: title.trim(),
      description: description.trim(),
      category,
      budgetCents: parseInt(budgetCents, 10),
      deadline: new Date(deadline).toISOString(),
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Criar Projeto</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Publique um novo projeto e receba propostas de freelancers.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border bg-card p-6">
        <Input
          label="Título"
          placeholder="Ex: Criação de landing page para restaurante"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={formErrors.title}
        />

        <div>
          <label className="block text-sm font-medium text-foreground">Categoria</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 block h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm text-foreground shadow-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          >
            <option value="">Selecione uma categoria</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {formErrors.category && (
            <p className="mt-1 text-sm text-danger">{formErrors.category}</p>
          )}
        </div>

        <Textarea
          label="Descrição"
          placeholder="Descreva em detalhes o que precisa, o escopo do trabalho, tecnologias desejadas etc."
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={formErrors.description}
          hint={`${description.length}/5000 caracteres`}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Orçamento (R$)"
            type="number"
            placeholder="Ex: 50000"
            value={budgetCents}
            onChange={(e) => setBudgetCents(e.target.value)}
            error={formErrors.budgetCents}
            hint="Em centavos (R$ 500,00 = 50000)"
          />
          <Input
            label="Prazo de entrega"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            error={formErrors.deadline}
          />
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-info/30 bg-info/10 px-4 py-3 text-sm text-info">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p>Após publicar, você receberá propostas de freelancers interessados.</p>
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={createProject.isPending}>
            Publicar Projeto
          </Button>
        </div>

        {submitProgress !== undefined && (
          <div className="rounded-lg border bg-muted/30 p-4">
            <PercentageLoader
              percentage={submitProgress}
              variant="brand"
              showLabel
              label={submitProgress >= 90 ? "Finalizando…" : `Enviando… ${submitProgress}%`}
            />
          </div>
        )}
      </form>
    </div>
  );
}
