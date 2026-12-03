import type { ContractListItem } from "@fastwork/shared";
import { ArrowUpRight, FileCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "../../../components/ui/EmptyState";
import { formatCents } from "../../../lib/formatters";
import { contractStatus } from "../../../lib/status";

type RecentContractsProps = {
  contracts: ContractListItem[];
  isLoading: boolean;
};

/** Latest contracts with status and counterpart, replacing the old static activity placeholder. */
export function RecentContracts({ contracts, isLoading }: RecentContractsProps) {
  const recent = contracts.slice(0, 3);

  return (
    <section aria-labelledby="recent-contracts-heading">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="recent-contracts-heading" className="text-lg font-semibold text-foreground">
          Contratos recentes
        </h2>
        <Link
          to="/contratos"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
        >
          Ver todos
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-2" aria-hidden="true">
          {[0, 1].map((index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-xl border border-border bg-card"
            />
          ))}
        </div>
      ) : recent.length === 0 ? (
        <EmptyState
          icon={FileCheck}
          title="Nenhum contrato ainda"
          description="Quando uma proposta for aceita, o contrato aparece aqui com status e valores."
        />
      ) : (
        <ul className="space-y-2">
          {recent.map((contract) => {
            const status = contractStatus(contract.status);

            return (
              <li key={contract.id}>
                <Link
                  to={`/contratos/${contract.id}`}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 transition-colors hover:border-border-hover hover:bg-surface/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {contract.projectTitle}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      com {contract.partner.name}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${status.className}`}
                    >
                      {status.label}
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-foreground">
                      {formatCents(contract.amountCents)}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
