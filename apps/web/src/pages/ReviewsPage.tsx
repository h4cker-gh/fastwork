import { useQuery } from "@tanstack/react-query";
import type { ContractListItem } from "@fastwork/shared";
import { SearchX, Star } from "lucide-react";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { ListSkeleton } from "../components/ui/ListSkeleton";
import { ReviewContractCard } from "../features/reviews/components/ReviewContractCard";
import { apiRequest } from "../lib/api";

/** Client-side reviews of completed contracts. */
export function ReviewsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["contracts", "client"],
    queryFn: () => apiRequest<{ contracts: ContractListItem[] }>("/contracts?role=client"),
  });

  const completed =
    data?.contracts.filter((contract) => contract.status === "COMPLETED") ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Avaliações"
        description="Avalie os freelancers dos seus contratos concluídos e ajude outros clientes."
      />

      {isLoading ? (
        <ListSkeleton rows={3} className="sm:grid-cols-1 xl:grid-cols-1" />
      ) : error ? (
        <EmptyState
          icon={SearchX}
          title="Não foi possível carregar as avaliações"
          description={error.message}
          action={
            <Button size="sm" variant="secondary" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          }
        />
      ) : completed.length === 0 ? (
        <EmptyState
          icon={Star}
          title="Nenhum contrato concluído"
          description="Quando um contrato como cliente for concluído, você poderá avaliar o freelancer aqui."
        />
      ) : (
        <div className="space-y-4">
          {completed.map((contract) => (
            <ReviewContractCard key={contract.id} contract={contract} />
          ))}
        </div>
      )}
    </div>
  );
}
