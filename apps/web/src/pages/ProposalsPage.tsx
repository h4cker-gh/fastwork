import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { Alert } from "../components/ui/Alert";
import { cn } from "../lib/cn";
import { apiRequest } from "../lib/api";
import { useAuth } from "../features/auth/AuthContext";

function formatCents(value: number): string {
  return `R$ ${(value / 100).toLocaleString("pt-BR")}`;
}

type ProposalItem = {
  id: string;
  message: string;
  priceCents: number;
  estimatedDays: number;
  status: string;
  createdAt: string;
  freelancer: { id: string; name: string; avatarUrl: string | null; skills: string[] };
};

type ProposalList = { proposals: ProposalItem[] };

export function ProposalsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"all" | "pending" | "accepted" | "rejected">("all");

  const { data, isLoading } = useQuery<ProposalList>({
    queryKey: ["proposals", "mine"],
    queryFn: async () => {
      const resp = await apiRequest<ProposalList>("/proposals/mine");
      return resp;
    },
  });

  const acceptProposal = useMutation({
    mutationFn: async (proposalId: string) => {
      await apiRequest<{ contract: { id: string } }>(`/proposals/${proposalId}/accept`, {
        method: "POST",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proposals", "mine"] });
    },
  });

  const rejectProposal = useMutation({
    mutationFn: async (proposalId: string) => {
      await apiRequest<void>(`/proposals/${proposalId}/reject`, {
        method: "POST",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proposals", "mine"] });
    },
  });

  const proposals = data?.proposals ?? [];
  const filtered = filter === "all" ? proposals : proposals.filter((p) => p.status === filter.toUpperCase());

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Minhas Propostas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Acompanhe o status das suas propostas enviadas.
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(["all", "pending", "accepted", "rejected"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              filter === f
                ? "bg-primary text-primary-foreground"
                : "bg-surface text-muted-foreground hover:bg-surface-hover",
            )}
          >
            {f === "all" && "Todas"}
            {f === "pending" && "Pendentes"}
            {f === "accepted" && "Aceitas"}
            {f === "rejected" && "Rejeitadas"}
          </button>
        ))}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">Carregando...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <p className="text-muted-foreground">Nenhuma proposta encontrada.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((proposal) => (
            <div key={proposal.id} className="rounded-xl border bg-card p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar name={proposal.freelancer.name} src={proposal.freelancer.avatarUrl} size="md" />
                  <div>
                    <p className="font-semibold text-foreground">{proposal.freelancer.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatCents(proposal.priceCents)} · {proposal.estimatedDays} dias
                    </p>
                    {proposal.freelancer.skills.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {proposal.freelancer.skills.join(" · ")}
                      </p>
                    )}
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium",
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
              <p className="mt-3 text-sm text-muted-foreground">{proposal.message}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Enviada em {new Date(proposal.createdAt).toLocaleDateString("pt-BR")}
              </p>

              {/* Client actions */}
              {proposal.status === "PENDING" && (
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => acceptProposal.mutate(proposal.id)}
                    isLoading={acceptProposal.isPending}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Aceitar
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      if (window.confirm("Rejeitar esta proposta?")) {
                        rejectProposal.mutate(proposal.id);
                      }
                    }}
                    isLoading={rejectProposal.isPending}
                  >
                    <XCircle className="h-4 w-4" />
                    Rejeitar
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
