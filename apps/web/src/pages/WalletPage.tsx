import { useQuery } from "@tanstack/react-query";
import type { WalletBalance } from "@fastwork/shared";
import { SearchX } from "lucide-react";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { BalanceCard } from "../features/wallet/components/BalanceCard";
import { DepositForm } from "../features/wallet/components/DepositForm";
import { TransactionList } from "../features/wallet/components/TransactionList";
import { apiRequest } from "../lib/api";

/** Wallet page: balance, deposit form and statement. */
export function WalletPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["wallet", "balance"],
    queryFn: () => apiRequest<WalletBalance>("/wallet/balance"),
  });

  const transactions = data?.transactions ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Carteira"
        description="Gerencie seu saldo, depósitos e movimentações."
      />

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2" aria-hidden="true">
          <div className="h-48 animate-pulse rounded-2xl border border-border bg-card" />
          <div className="h-48 animate-pulse rounded-2xl border border-border bg-card" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-card lg:col-span-2" />
        </div>
      ) : error ? (
        <EmptyState
          icon={SearchX}
          title="Não foi possível carregar a carteira"
          description={error.message}
          action={
            <Button size="sm" variant="secondary" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <BalanceCard
              balanceCents={data?.balanceCents ?? 0}
              transactionCount={transactions.length}
            />
            <DepositForm />
          </div>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-foreground">Extrato</h2>
            <TransactionList transactions={transactions} />
          </section>
        </>
      )}
    </div>
  );
}
