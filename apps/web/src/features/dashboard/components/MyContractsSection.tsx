import { useQuery } from "@tanstack/react-query";
import type { ContractListItem } from "@fastwork/shared";
import { FileQuestion, FileText } from "lucide-react";
import { ButtonLink } from "../../../components/ui/Button";
import { EmptyState } from "../../../components/ui/EmptyState";
import { ListSkeleton } from "../../../components/ui/ListSkeleton";
import { ContractCard } from "../../../features/contracts/components/ContractCard";
import { ReportButton } from "../../../features/reporting/components/ReportButton";
import { apiRequest } from "../../../lib/api";
import { SECTION_COLORS } from "../../../lib/reporting";
import { useAuth } from "../../../features/auth/AuthContext";
import { Link } from "react-router-dom";

type MyContractsSectionProps = {
  title: string;
  description: string;
  status: string;
  icon: React.ElementType;
};

export function MyContractsSection({ title, description, status, icon: Icon }: MyContractsSectionProps) {
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["myContracts", status],
    queryFn: async () => {
      const response = await apiRequest<{ contracts: ContractListItem[] }>("/contracts");
      return status
        ? response.contracts.filter((contract) => contract.status === status)
        : response.contracts;
    },
  });

  if (isLoading) {
    return <ListSkeleton />;
  }

  if (error) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Erro ao carregar"
        description="Não foi possível carregar seus contratos."
      />
    );
  }

  const contracts = data ?? [];
  const colors = SECTION_COLORS.MY_CONTRACTS;

  if (contracts.length === 0) {
    return (
      <div className={`rounded-2xl border ${colors.border} bg-card p-6`}>
        <div className="flex flex-col items-center justify-center py-12">
          <div className={`rounded-full p-4 ${colors.bg}`}>
            <Icon className={`h-8 w-8 ${colors.text}`} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-foreground">Nenhum contrato</h3>
          <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
            {description}
          </p>
          <ButtonLink
            to="/projetos"
            variant="primary"
            className={`mt-6 ${colors.text} hover:${colors.bg}`}
          >
            Encontrar projetos
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border ${colors.border} bg-card p-6`}>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`rounded-xl p-2 ${colors.bg}`}>
            <Icon className={`h-5 w-5 ${colors.text}`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            <p className="text-sm text-muted-foreground">{contracts.length} contrato(s)</p>
          </div>
        </div>
        <Link
          to="/contratos"
          className={`text-sm font-medium ${colors.text} hover:underline`}
        >
          Ver todos
        </Link>
      </div>

      <div className="space-y-3">
        {contracts.map((contract) => (
          <div key={contract.id} className="relative">
            <ContractCard contract={contract} currentUserId={user?.id} />
            <div className="absolute top-3 right-3">
              <ReportButton type="contract" id={contract.id} variant="ghost" size="sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
