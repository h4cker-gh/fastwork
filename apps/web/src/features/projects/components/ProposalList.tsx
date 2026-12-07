import type { ProposalListItem, ProjectDetail } from "@fastwork/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, FileText, Trash2, XCircle, Zap } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { Avatar } from "../../../components/ui/Avatar";
import { Button } from "../../../components/ui/Button";
import { EmptyState } from "../../../components/ui/EmptyState";
import { OwnershipBadge } from "../../../components/ui/OwnershipBadge";
import { showToast } from "../../../components/ui/Toast";
import { ApiError, apiRequest } from "../../../lib/api";
import { cn } from "../../../lib/cn";
import { formatCents, formatDate } from "../../../lib/formatters";
import { proposalStatus } from "../../../lib/status";
import { useAuth } from "../../../features/auth/AuthContext";
import { ReportButton } from "../../../features/reporting/components/ReportButton";

type ProposalListProps = {
  proposals: ProposalListItem[];
  canManage?: boolean;
  projectId?: string;
  emptyTitle: string;
  emptyDescription: string;
};

/** Proposal cards with optional client accept/reject actions. */
export function ProposalList({
  proposals,
  canManage = false,
  projectId,
  emptyTitle,
  emptyDescription,
}: ProposalListProps) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const accept = useMutation({
    mutationFn: async (proposalId: string) => {
      const response = await apiRequest<{ contract: { id: string } }>(
        `/proposals/${proposalId}/accept`,
        { method: "POST" },
      );
      return response.contract;
    },
    onSuccess: (contract) => {
      void queryClient.invalidateQueries({ queryKey: ["proposals"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      if (projectId) {
        void queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      }
      showToast({
        variant: "success",
        title: "Proposta aceita",
        description: "O contrato foi criado e já está disponível.",
      });
      navigate(`/contratos/${contract.id}`);
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof ApiError
          ? mutationError.message
          : "Não foi possível aceitar a proposta.";
      setError(message);
      showToast({ variant: "error", title: "Falha ao aceitar proposta", description: message });
    },
  });

  const reject = useMutation({
    mutationFn: (proposalId: string) =>
      apiRequest<void>(`/proposals/${proposalId}/reject`, { method: "POST" }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["proposals"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      showToast({ variant: "success", title: "Proposta rejeitada" });
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof ApiError
          ? mutationError.message
          : "Não foi possível rejeitar a proposta.";
      setError(message);
      showToast({ variant: "error", title: "Falha ao rejeitar proposta", description: message });
    },
  });

  const deleteProposal = useMutation({
    mutationFn: async (proposalId: string) => {
      try {
        await apiRequest<void>(`/proposals/${proposalId}`, { method: "DELETE" });
        return { success: true, proposalId };
      } catch (error: any) {
        // Se o projeto foi removido, continua com a remoção automática
        if (error?.message?.includes("projeto foi removido") || error?.message?.includes("PROJECT_NOT_FOUND")) {
          return { success: true, proposalId, projectRemoved: true };
        }
        throw error;
      }
    },
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: ["proposals"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      
      if (result.projectRemoved) {
        // Projeto foi removido, redireciona para a página do projeto
        // que mostrará a mensagem de erro apropriada
        void queryClient.invalidateQueries({ queryKey: ["project", result.proposalId] });
      }
      
      showToast({ variant: "success", title: result.projectRemoved ? "Proposta removida" : "Proposta removida", description: result.projectRemoved ? "O projeto foi removido." : "" });
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof ApiError
          ? mutationError.message
          : "Não foi possível deletar a proposta.";
      setError(message);
      showToast({ variant: "error", title: "Falha ao remover proposta", description: message });
    },
  });

  if (proposals.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title={emptyTitle}
        description={emptyDescription}
        className="py-12"
      />
    );
  }

  return (
    <div className="space-y-3">
      {error && <Alert>{error}</Alert>}

      <div className="grid gap-3">
        {proposals.map((proposal, index) => {
          const status = proposalStatus(proposal.status);
          const isOwn = proposal.freelancer.id === user?.id;

          return (
            <article
              key={proposal.id}
              className={cn(
                "group relative overflow-hidden rounded-2xl border bg-card p-5 transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/10 hover:border-amber-500/30",
                isOwn
                  ? "border-primary/50 bg-gradient-to-br from-amber-500/10 via-card to-card"
                  : "border-border",
              )}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <Avatar
                    name={proposal.freelancer.name}
                    src={proposal.freelancer.avatarUrl}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {isOwn ? "Você" : proposal.freelancer.name}
                    </p>
                    <p className="text-sm tabular-nums text-muted-foreground">
                      {formatCents(proposal.priceCents)} · {proposal.estimatedDays} dias
                    </p>
                    {proposal.freelancer.skills.length > 0 && (
                      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                        {proposal.freelancer.skills.join(" · ")}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                  {isOwn && <OwnershipBadge kind="proposal" />}
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
                      status.className,
                    )}
                  >
                    {status.label}
                  </span>
                </div>
              </div>

              <p 
                className="mt-4 whitespace-pre-line break-words text-sm leading-6 text-muted-foreground"
                title={proposal.message}
              >
                {proposal.message}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Enviada em {formatDate(proposal.createdAt)}
              </p>

              {canManage && proposal.status === "PENDING" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => accept.mutate(proposal.id)}
                    isLoading={accept.isPending}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Aceitar
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      if (window.confirm("Rejeitar esta proposta?")) {
                        reject.mutate(proposal.id);
                      }
                    }}
                    isLoading={reject.isPending}
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Rejeitar
                  </Button>
                </div>
              )}

              {proposal.freelancer.id === user?.id && proposal.status === "PENDING" && (
                <div className="mt-4">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      if (window.confirm("Tem certeza que deseja remover esta proposta?")) {
                        deleteProposal.mutate(proposal.id);
                      }
                    }}
                    isLoading={deleteProposal.isPending}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Remover proposta
                  </Button>
                </div>
              )}

              <div className="mt-4 flex justify-end">
                <ReportButton type="proposal" id={proposal.id} variant="ghost" size="sm" />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
