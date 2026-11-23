import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Star,
  Undo2,
  XCircle,
} from "lucide-react";
import { useAuth } from "../features/auth/AuthContext";
import { apiRequest } from "../lib/api";
import { cn } from "../lib/cn";
import { Button } from "../components/ui/Button";
import { Avatar } from "../components/ui/Avatar";
import { Alert } from "../components/ui/Alert";
import { Textarea } from "../components/ui/Textarea";
import { CONTRACT_TRANSITIONS } from "@fastwork/shared";

type ContractStatus = string;

type ContractDetailType = {
  id: string;
  amountCents: number;
  status: ContractStatus;
  projectTitle: string;
  projectDescription: string;
  deadline: string;
  deliveredAt: string | null;
  approvedAt: string | null;
  revisionsUsed: number;
  createdAt: string;
  updatedAt: string;
  client: { id: string; name: string; avatarUrl: string | null };
  freelancer: { id: string; name: string; avatarUrl: string | null; skills: string[] };
  proposal: { message: string; priceCents: number; estimatedDays: number };
};

type ReviewResult = {
  id: string;
  rating: number;
  comment: string | null;
  reviewerId: string;
  createdAt: string;
};

const statusLabels: Record<ContractStatus, string> = {
  AWAITING_DEPOSIT: "Aguardando depósito",
  FUNDED: "Financeiro bloqueado",
  IN_PROGRESS: "Em andamento",
  DELIVERED: "Entregue",
  REVISION: "Em revisão",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
};

const statusClasses: Record<ContractStatus, string> = {
  AWAITING_DEPOSIT: "bg-warning/20 text-warning",
  FUNDED: "bg-info/20 text-info",
  IN_PROGRESS: "bg-primary/20 text-primary",
  DELIVERED: "bg-info/20 text-info",
  REVISION: "bg-warning/20 text-warning",
  COMPLETED: "bg-success/20 text-success",
  CANCELLED: "bg-danger/20 text-danger",
};

function formatCents(value: number): string {
  return `R$ ${(value / 100).toLocaleString("pt-BR")}`;
}

export function ContractDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  if (!id) return null;

  const isClient = user?.id === "placeholder"; // will be checked after fetch

  const { data: detailData, isLoading, error } = useQuery({
    queryKey: ["contract", id],
    queryFn: async () => {
      const resp = await apiRequest<{ contract: ContractDetailType }>(`/contracts/${id}`);
      return resp.contract;
    },
  });

  const { data: reviewData } = useQuery({
    queryKey: ["contract-review", id],
    queryFn: async () => {
      const resp = await apiRequest<{ review: ReviewResult | null }>(`/contracts/${id}/review`);
      return resp.review;
    },
  });

  const contract = detailData;
  const review = reviewData;

  const currentClient = contract?.client.id ?? "";
  const currentFreelancer = contract?.freelancer.id ?? "";
  const clientMode = user?.id === currentClient;
  const freelancerMode = user?.id === currentFreelancer;

  // Status transition actions
  const statusAction = useMutation({
    mutationFn: async (newStatus: string) => {
      await apiRequest<{ contract: ContractDetailType }>(`/contracts/${id}/status`, {
        method: "PATCH",
        body: { status: newStatus },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract", id] });
      queryClient.invalidateQueries({ queryKey: ["contract-review", id] });
    },
  });

  const deliveryAction = useMutation({
    mutationFn: async () => {
      await apiRequest<{ contract: ContractDetailType }>(`/contracts/${id}/deliver`, {
        method: "POST",
        body: {},
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract", id] });
    },
  });

  const approveAction = useMutation({
    mutationFn: async () => {
      await apiRequest<{ contract: ContractDetailType }>(`/contracts/${id}/approve`, {
        method: "POST",
        body: {},
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract", id] });
      queryClient.invalidateQueries({ queryKey: ["contract-review", id] });
    },
  });

  const revisionAction = useMutation({
    mutationFn: async () => {
      await apiRequest<{ contract: ContractDetailType }>(`/contracts/${id}/revision`, {
        method: "POST",
        body: {},
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract", id] });
    },
  });

  const cancelAction = useMutation({
    mutationFn: async () => {
      await apiRequest<{ contract: ContractDetailType }>(`/contracts/${id}/cancel`, {
        method: "POST",
        body: {},
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract", id] });
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (input: { rating: number; comment?: string }) => {
      await apiRequest<{ review: ReviewResult }>(`/contracts/${id}/review`, {
        method: "POST",
        body: input,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contract-review", id] });
      setReviewComment("");
      setAlert({ type: "success", message: "Avaliação enviada com sucesso!" });
    },
  });

  function handleAction(newStatus: string) {
    statusAction.mutate(newStatus);
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          Carregando...
        </div>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <Alert>Contrato não encontrado.</Alert>
      </div>
    );
  }

  const allowedTransitions = CONTRACT_TRANSITIONS[contract.status as keyof typeof CONTRACT_TRANSITIONS] ?? [];

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link to="/contratos" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Voltar aos contratos
        </Link>
        <span className={cn("rounded-full px-3 py-1 text-xs font-medium", statusClasses[contract.status])}>
          {statusLabels[contract.status]}
        </span>
      </div>

      {alert && (
        <Alert variant="error">
          {alert.message}
        </Alert>
      )}

      {/* Status info */}
      <div className="overflow-hidden rounded-xl border bg-card p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{contract.projectTitle}</h1>
            <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                Prazo: {new Date(contract.deadline).toLocaleDateString("pt-BR")}
              </span>
              <span className="flex items-center gap-1">
                <FileText className="h-4 w-4" />
                Revisões usadas: {contract.revisionsUsed}
              </span>
            </div>
          </div>
          <p className="shrink-0 text-2xl font-bold text-primary">{formatCents(contract.amountCents)}</p>
        </div>
      </div>

      {/* Client & Freelancer */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Client */}
        <div className="rounded-xl border bg-card p-5">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Cliente</h3>
          <div className="flex items-center gap-3">
            <Avatar name={contract.client.name} src={contract.client.avatarUrl} size="md" />
            <div>
              <p className="font-medium text-foreground">{contract.client.name}</p>
              <p className="text-xs text-muted-foreground">Publicou o projeto</p>
            </div>
          </div>
        </div>
        {/* Freelancer */}
        <div className="rounded-xl border bg-card p-5">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Freelancer</h3>
          <div className="flex items-center gap-3">
            <Avatar name={contract.freelancer.name} src={contract.freelancer.avatarUrl} size="md" />
            <div>
              <p className="font-medium text-foreground">{contract.freelancer.name}</p>
              {contract.freelancer.skills.length > 0 && (
                <p className="text-xs text-muted-foreground">{contract.freelancer.skills.join(", ")}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Proposal */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="mb-3 text-lg font-semibold text-foreground">Proposta</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-muted-foreground">Valor</p>
            <p className="font-semibold text-foreground">{formatCents(contract.proposal.priceCents)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Prazo estimado</p>
            <p className="font-semibold text-foreground">{contract.proposal.estimatedDays} dias</p>
          </div>
        </div>
        <div className="mt-4 border-t pt-4">
          <p className="text-sm text-muted-foreground">{contract.proposal.message}</p>
        </div>
      </div>

      {/* Description */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="mb-3 text-lg font-semibold text-foreground">Descrição do Projeto</h2>
        <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{contract.projectDescription}</p>
      </div>

      {/* Status transitions */}
      {(contract.status === "AWAITING_DEPOSIT" || contract.status === "FUNDED" || contract.status === "IN_PROGRESS" || contract.status === "DELIVERED" || contract.status === "REVISION") && (
        <div className="rounded-xl border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Ações</h2>
          <div className="flex flex-wrap gap-2">
            {/* Client actions */}
            {clientMode && contract.status === "AWAITING_DEPOSIT" && (
              <>
                <Button
                  variant="primary"
                  onClick={() => handleAction("FUNDED")}
                  isLoading={statusAction.isPending}
                >
                  Financeiro bloqueado
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => cancelAction.mutate()}
                  isLoading={cancelAction.isPending}
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  Cancelar
                </Button>
              </>
            )}
            {clientMode && contract.status === "DELIVERED" && (
              <>
                <Button
                  variant="primary"
                  onClick={() => approveAction.mutate()}
                  isLoading={approveAction.isPending}
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Aprovar entrega
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => revisionAction.mutate()}
                  isLoading={revisionAction.isPending}
                >
                  <Undo2 className="mr-2 h-4 w-4" />
                  Solicitar revisão
                </Button>
              </>
            )}
            {/* Freelancer actions */}
            {freelancerMode && contract.status === "IN_PROGRESS" && (
              <Button
                variant="primary"
                onClick={() => deliveryAction.mutate()}
                isLoading={deliveryAction.isPending}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Entregar projeto
              </Button>
            )}
            {freelancerMode && contract.status === "REVISION" && (
              <Button
                variant="primary"
                onClick={() => handleAction("IN_PROGRESS")}
                isLoading={statusAction.isPending}
              >
                Retomar trabalho
              </Button>
            )}
            {/* Cancel (both) */}
            {freelancerMode && contract.status === "FUNDED" && (
              <Button
                variant="ghost"
                onClick={() => cancelAction.mutate()}
                isLoading={cancelAction.isPending}
              >
                Cancelar contrato
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Review section */}
      {contract.status === "COMPLETED" && clientMode && (
        <div className="rounded-xl border bg-card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
            <Star className="h-5 w-5 text-yellow-500" />
            Avaliação
          </h2>

          {review ? (
            <div className="space-y-3">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "h-5 w-5",
                      i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30",
                    )}
                  />
                ))}
              </div>
              {review.comment && <p className="text-sm text-muted-foreground">{review.comment}</p>}
              <p className="text-xs text-muted-foreground">
                Avaliado em {new Date(review.createdAt).toLocaleDateString("pt-BR")}
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                reviewMutation.mutate({ rating: reviewRating, comment: reviewComment.trim() || undefined });
              }}
              className="space-y-4"
            >
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setReviewRating(i + 1)}
                    className="transition-colors hover:text-yellow-400"
                  >
                    <Star
                      className={cn(
                        "h-6 w-6",
                        i < reviewRating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30",
                      )}
                    />
                  </button>
                ))}
              </div>
              <Textarea
                label="Comentário (opcional)"
                placeholder="Como foi trabalhar com este freelancer?"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows={3}
              />
              <Button type="submit" isLoading={reviewMutation.isPending}>
                Enviar avaliação
              </Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
