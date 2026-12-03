import { useQuery } from "@tanstack/react-query";
import type { ProposalListItem } from "@fastwork/shared";
import { FileText, SearchX } from "lucide-react";
import { useState } from "react";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ListSkeleton } from "../components/ui/ListSkeleton";
import { PageHeader } from "../components/ui/PageHeader";
import { ProposalList } from "../features/projects/components/ProposalList";
import { apiRequest } from "../lib/api";
import { cn } from "../lib/cn";

const filters = [
  ["all", "Todas"],
  ["pending", "Pendentes"],
  ["accepted", "Aceitas"],
  ["rejected", "Rejeitadas"],
] as const;

type ProposalFilter = (typeof filters)[number][0];

/** List of proposals submitted by the signed-in freelancer. */
export function ProposalsPage() {
  const [filter, setFilter] = useState<ProposalFilter>("all");

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["proposals", "mine"],
    queryFn: async () => {
      const response = await apiRequest<{ proposals: ProposalListItem[] }>("/proposals/mine");
      return response.proposals;
    },
  });

  const proposals = data ?? [];
  const filtered =
    filter === "all"
      ? proposals
      : proposals.filter((proposal) => proposal.status === filter.toUpperCase());

  return (
    <div className="space-y-6">
      <PageHeader
        title="Minhas propostas"
        description="Acompanhe o status das propostas que você enviou."
      />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar propostas">
        {filters.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              filter === key
                ? "bg-primary text-primary-foreground"
                : "bg-surface text-muted-foreground hover:bg-surface-hover hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <ListSkeleton rows={4} className="xl:grid-cols-2" />
      ) : error ? (
        <EmptyState
          icon={SearchX}
          title="Não foi possível carregar suas propostas"
          description={error.message}
          action={
            <Button size="sm" variant="secondary" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          }
        />
      ) : (
        <ProposalList
          proposals={filtered}
          emptyTitle={filter === "all" ? "Nenhuma proposta enviada" : "Nenhuma proposta neste filtro"}
          emptyDescription={
            filter === "all"
              ? "Explore projetos abertos e envie sua primeira proposta."
              : "Troque o filtro para ver outras propostas."
          }
        />
      )}

      {!isLoading && !error && filtered.length > 0 && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileText className="h-4 w-4" aria-hidden="true" />
          {filtered.length} proposta{filtered.length !== 1 ? "s" : ""} exibida
          {filtered.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}
