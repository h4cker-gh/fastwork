import { useQuery } from "@tanstack/react-query";
import type { WalletBalance } from "@fastwork/shared";
import { SearchX, Zap } from "lucide-react";
import { Button } from "../components/ui/Button";
import { ButtonLink } from "../components/ui/Button";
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
            <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100 p-6 dark:border-amber-800 dark:from-amber-900/20 dark:to-amber-800/20">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-500 p-2">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-amber-700 dark:text-amber-400">
                    PIX Fastwork
                  </h3>
                  <p className="text-xs text-amber-600/80 dark:text-amber-400/80">
                    Depósito rápido e seguro
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <ButtonLink
                  to="/pix"
                  variant="secondary"
                  className="w-full bg-amber-500 text-white hover:bg-amber-600"
                >
                  Ir para a página PIX
                </ButtonLink>
              </div>
            </div>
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
