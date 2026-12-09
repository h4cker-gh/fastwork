import { useQuery } from "@tanstack/react-query";
import type { ContractListItem } from "@fastwork/shared";
import { FileCheck, SearchX } from "lucide-react";
import { useState } from "react";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ListSkeleton } from "../components/ui/ListSkeleton";
import { PageHeader } from "../components/ui/PageHeader";
import { useAuth } from "../features/auth/AuthContext";
import { ContractCard } from "../features/contracts/components/ContractCard";
import { apiRequest } from "../lib/api";
import { cn } from "../lib/cn";

const roleFilters = [
  ["all", "Todos"],
  ["client", "Como cliente"],
  ["freelancer", "Como freelancer"],
] as const;

type RoleFilter = (typeof roleFilters)[number][0];

/** Signed-in contract list with client/freelancer filtering. */
export function ContractsListPage() {
  const { user } = useAuth();
  const [role, setRole] = useState<RoleFilter>("all");

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["contracts", role],
    queryFn: () =>
      apiRequest<{ contracts: ContractListItem[] }>(`/contracts?role=${role}`),
  });

  const contracts = data?.contracts ?? [];

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        title="Contratos"
        description="Acompanhe seus contratos ativos e concluídos, como cliente ou freelancer."
      />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar contratos por papel">
        {roleFilters.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={role === key}
            onClick={() => setRole(key)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              role === key
                ? "bg-primary text-primary-foreground"
                : "bg-surface text-muted-foreground hover:bg-surface-hover hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <ListSkeleton count={4} className="sm:grid-cols-1 xl:grid-cols-2" />
      ) : error ? (
        <EmptyState
          icon={SearchX}
          title="Não foi possível carregar os contratos"
          description={error.message}
          action={
            <Button size="sm" variant="secondary" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          }
        />
      ) : contracts.length === 0 ? (
        <EmptyState
          icon={FileCheck}
          title="Nenhum contrato encontrado"
          description={
            role === "all"
              ? "Contratos aparecem aqui quando uma proposta é aceita."
              : "Nenhum contrato neste papel por enquanto. Tente outro filtro."
          }
          action={
            role !== "all" ? (
              <Button size="sm" variant="secondary" onClick={() => setRole("all")}>
                Ver todos os contratos
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {contracts.map((contract) => (
            <ContractCard
              key={contract.id}
              contract={contract}
              currentUserId={user?.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
