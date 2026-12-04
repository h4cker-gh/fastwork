import type { ProposalListItem } from "@fastwork/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, FileText, Trash2, XCircle } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { Avatar } from "../../../components/ui/Avatar";
import { Button } from "../../../components/ui/Button";
import { EmptyState } from "../../../components/ui/EmptyState";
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
      if (projectId) {
        void queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      }
      navigate(`/contratos/${contract.id}`);
    },
    onError: (mutationError) => {
      setError(
        mutationError instanceof ApiError
          ? mutationError.message
          : "Não foi possível aceitar a proposta.",
      );
    },
  });

  const reject = useMutation({
    mutationFn: (proposalId: string) =>
      apiRequest<void>(`/proposals/${proposalId}/reject`, { method: "POST" }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["proposals"] });
    },
    onError: (mutationError) => {
      setError(
        mutationError instanceof ApiError
          ? mutationError.message
          : "Não foi possível rejeitar a proposta.",
      );
    },
  });

  const deleteProposal = useMutation({
    mutationFn: (proposalId: string) =>
      apiRequest<void>(`/proposals/${proposalId}`, { method: "DELETE" }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["proposals"] });
    },
    onError: (mutationError) => {
      setError(
        mutationError instanceof ApiError
          ? mutationError.message
          : "Não foi possível deletar a proposta.",
      );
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

      {proposals.map((proposal) => {
        const status = proposalStatus(proposal.status);

        return (
          <article key={proposal.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <Avatar
                  name={proposal.freelancer.name}
                  src={proposal.freelancer.avatarUrl}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">
                    {proposal.freelancer.name}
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
              <span
                className={cn(
                  "shrink-0 self-start rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
                  status.className,
                )}
              >
                {status.label}
              </span>
            </div>

            <p className="mt-4 whitespace-pre-line break-words text-sm leading-6 text-muted-foreground">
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
                    if (window.confirm("Tem certeza que deseja deletar esta proposta?")) {
                      deleteProposal.mutate(proposal.id);
                    }
                  }}
                  isLoading={deleteProposal.isPending}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Deletar proposta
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
  );
}
