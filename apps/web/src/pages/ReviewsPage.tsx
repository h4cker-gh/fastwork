import { useQuery } from "@tanstack/react-query";
import type { ContractListItem } from "@fastwork/shared";
import { SearchX, Star } from "lucide-react";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { ListSkeleton } from "../components/ui/ListSkeleton";
import { ReviewContractCard } from "../features/reviews/components/ReviewContractCard";
import { apiRequest } from "../lib/api";

/** Reviews of completed contracts, for both clients and freelancers. */
export function ReviewsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["contracts", "reviews"],
    queryFn: () => apiRequest<{ contracts: ContractListItem[] }>("/contracts"),
  });

  const completed =
    data?.contracts.filter((contract) => contract.status === "COMPLETED") ?? [];

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        title="Avaliações"
        description="Avalie as pessoas com quem você fechou contratos concluídos, como cliente ou freelancer."
      />

      {isLoading ? (
        <ListSkeleton count={3} className="sm:grid-cols-1 xl:grid-cols-1" />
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
          description="Quando um contrato seu for concluído, você poderá avaliar a outra pessoa aqui."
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
