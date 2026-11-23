import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, CalendarDays, Tag } from "lucide-react";
import { Alert } from "../components/ui/Alert";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { useAuth } from "../features/auth/AuthContext";
import { cn } from "../lib/cn";
import { ApiError, apiRequest } from "../lib/api";

function formatCents(value: number): string {
  return `R$ ${(value / 100).toLocaleString("pt-BR")}`;
}

function statusLabel(status: string): string {
  const map: Record<string, string> = {
    OPEN: "Aberto",
    IN_PROGRESS: "Em andamento",
    DELIVERED: "Entregue",
    COMPLETED: "Concluído",
    CANCELLED: "Cancelado",
  };
  return map[status] ?? status;
}

function statusBadge(status: string): string {
  const map: Record<string, string> = {
    OPEN: "bg-success/20 text-success",
    IN_PROGRESS: "bg-warning/20 text-warning",
    DELIVERED: "bg-info/20 text-info",
    COMPLETED: "bg-muted-foreground/20 text-muted-foreground",
    CANCELLED: "bg-danger/20 text-danger",
  };
  return map[status] ?? "";
}

type ProjectDetail = {
  id: string;
  title: string;
  description: string;
  category: string;
  budgetCents: number;
  deadline: string;
  status: string;
  createdAt: string;
  client: { id: string; name: string; avatarUrl: string | null };
  freelancer?: { id: string; name: string; avatarUrl: string | null };
};

type ProposalItem = {
  id: string;
  message: string;
  priceCents: number;
  estimatedDays: number;
  status: string;
  createdAt: string;
  freelancer: { id: string; name: string; avatarUrl: string | null; skills: string[] };
};

type ProposalFormErrors = Partial<Record<"priceCents" | "message" | "estimatedDays", string>>;

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formErrors, setFormErrors] = useState<ProposalFormErrors>({});
  const [formMessage, setFormMessage] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formDays, setFormDays] = useState("");

  const { data: project, isLoading: projectLoading } = useQuery<ProjectDetail>({
    queryKey: ["project", id],
    queryFn: async () => {
      const resp = await apiRequest<{ project: ProjectDetail }>(`/projects/${id}`);
      return resp.project;
    },
  });

  const { data: proposalsData, isLoading: proposalsLoading } = useQuery<ProposalItem[]>({
    queryKey: ["proposals", id],
    queryFn: async () => {
      const resp = await apiRequest<{ proposals: ProposalItem[] }>(`/proposals/project/${id}`);
      return resp.proposals;
    },
  });

  const proposals = proposalsData ?? [];
  const isLoading = projectLoading || proposalsLoading;

  const createProposal = useMutation({
    mutationFn: async (input: { priceCents: number; message: string; estimatedDays: number }) => {
      const resp = await apiRequest<{ proposal: { id: string } }>(
        `/proposals/project/${project!.id}`,
        { method: "POST", body: input },
      );
      return resp;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proposals", id] });
      setShowForm(false);
      setFormMessage("");
      setFormPrice("");
      setFormDays("");
      setFormErrors({});
    },
    onError: (error) => {
      if (error instanceof ApiError && error.fields) {
        setFormErrors(error.fields as ProposalFormErrors);
      }
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <div className="flex h-40 items-center justify-center text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <Alert>Projeto não encontrado.</Alert>
      </div>
    );
  }

  const isClient = user?.id === project.client.id;
  const hasProposed = user && proposals.some((p) => p.freelancer.id === user.id);

  async function handleProposalSubmit(e: React.FormEvent) {
    e.preventDefault();
    const priceCents = parseInt(formPrice, 10);
    const estimatedDays = parseInt(formDays, 10);

    const errors: ProposalFormErrors = {};
    if (!formPrice || isNaN(priceCents) || priceCents < 100) {
      errors.priceCents = "Informe um valor válido (mínimo R$ 1,00).";
    }
    if (!formDays || isNaN(estimatedDays) || estimatedDays < 1) {
      errors.estimatedDays = "Informe um prazo válido (mínimo 1 dia).";
    }
    if (!formMessage || formMessage.trim().length < 20) {
      errors.message = "A mensagem deve ter pelo menos 20 caracteres.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    createProposal.mutate({ priceCents, message: formMessage, estimatedDays });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Back link */}
      <Link to="/projetos" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Voltar aos projetos
      </Link>

      {/* Project header */}
      <div className="rounded-xl border bg-card p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <h1 className="text-2xl font-bold text-foreground">{project.title}</h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Tag className="h-4 w-4" />
                {project.category}
              </span>
              <span className="flex items-center gap-1">
                <CalendarDays className="h-4 w-4" />
                Prazo: {new Date(project.deadline).toLocaleDateString("pt-BR")}
              </span>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-2xl font-bold text-primary">{formatCents(project.budgetCents)}</p>
            <span
              className={cn(
                "inline-block rounded-full px-3 py-1 text-xs font-medium",
                statusBadge(project.status),
              )}
            >
              {statusLabel(project.status)}
            </span>
          </div>
        </div>

        {/* Client info */}
        <div className="mt-4 flex items-center gap-3 border-t pt-4">
          <Avatar name={project.client.name} src={project.client.avatarUrl} size="md" />
          <div>
            <p className="text-sm font-medium text-foreground">{project.client.name}</p>
            <p className="text-xs text-muted-foreground">Publicou em {new Date(project.createdAt).toLocaleDateString("pt-BR")}</p>
          </div>
        </div>

        {/* Assigned freelancer */}
        {project.freelancer && (
          <div className="mt-3 flex items-center gap-2 text-sm text-info">
            <Tag className="h-4 w-4" />
            Freelancer: <span className="font-medium">{project.freelancer.name}</span>
          </div>
        )}
      </div>

      {/* Description */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="mb-3 text-lg font-semibold text-foreground">Descrição</h2>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{project.description}</p>
      </div>

      {/* Proposals */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="mb-3 text-lg font-semibold text-foreground">
          Propostas ({proposals.length})
        </h2>
        {proposals.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma proposta enviada ainda.</p>
        ) : (
          <div className="space-y-3">
            {proposals.map((proposal) => (
              <div key={proposal.id} className="rounded-lg border p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar name={proposal.freelancer.name} src={proposal.freelancer.avatarUrl} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{proposal.freelancer.name}</p>
                      {proposal.freelancer.skills.length > 0 && (
                        <p className="text-xs text-muted-foreground">{proposal.freelancer.skills.join(", ")}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary">{formatCents(proposal.priceCents)}</p>
                    <p className="text-xs text-muted-foreground">{proposal.estimatedDays} dias</p>
                  </div>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{proposal.message}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {new Date(proposal.createdAt).toLocaleDateString("pt-BR")}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-medium",
                      proposal.status === "PENDING" && "bg-warning/20 text-warning",
                      proposal.status === "ACCEPTED" && "bg-success/20 text-success",
                      proposal.status === "REJECTED" && "bg-danger/20 text-danger",
                    )}
                  >
                    {proposal.status === "PENDING" && "Pendente"}
                    {proposal.status === "ACCEPTED" && "Aceita"}
                    {proposal.status === "REJECTED" && "Rejeitada"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Proposal form (freelancers only) */}
      {user && !isClient && !hasProposed && (
        <div className="rounded-xl border bg-card p-6">
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="text-lg font-semibold text-foreground"
          >
            {showForm ? "Fechar formulário" : "Enviar proposta"}
          </button>

          {showForm && (
            <form onSubmit={handleProposalSubmit} className="mt-4 space-y-4">
              {formErrors.message && (
                <Alert variant="error">{formErrors.message}</Alert>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Seu valor (R$)"
                  type="number"
                  placeholder="Ex: 50000"
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  error={formErrors.priceCents}
                  hint="Em centavos (R$ 500,00 = 50000)"
                />
                <Input
                  label="Prazo estimado (dias)"
                  type="number"
                  placeholder="Ex: 7"
                  value={formDays}
                  onChange={(e) => setFormDays(e.target.value)}
                  error={formErrors.estimatedDays}
                />
              </div>

              <Textarea
                label="Mensagem para o cliente"
                placeholder="Descreva como você vai resolver o projeto..."
                rows={5}
                value={formMessage}
                onChange={(e) => setFormMessage(e.target.value)}
                error={formErrors.message}
              />

              <div className="flex justify-end">
                <Button type="submit" isLoading={createProposal.isPending}>
                  Enviar proposta
                </Button>
              </div>
            </form>
          )}
        </div>
      )}

      {user && isClient && (
        <div className="rounded-xl border bg-card p-6">
          <Alert variant="success">
            Você é o cliente deste projeto. Gerencie as propostas na página de propostas.
          </Alert>
        </div>
      )}
    </div>
  );
}
