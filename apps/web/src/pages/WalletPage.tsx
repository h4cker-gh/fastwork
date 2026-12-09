import { useQuery } from "@tanstack/react-query";
import type { WalletBalance } from "@fastwork/shared";
import { SearchX, Zap, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "../components/ui/Button";
import { ButtonLink } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { BalanceCard } from "../features/wallet/components/BalanceCard";
import { TransactionList } from "../features/wallet/components/TransactionList";
import { apiRequest } from "../lib/api";

interface PixData {
  pixKey: string;
}

/** Wallet page: balance and statement. */
export function WalletPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["wallet", "balance"],
    queryFn: () => apiRequest<WalletBalance>("/wallet/balance"),
  });

  const { data: pixData } = useQuery({
    queryKey: ["pix-data"],
    queryFn: async (): Promise<PixData> => {
      const res = await apiRequest<PixData>("/pix/data");
      return res;
    },
  });

  const transactions = data?.transactions ?? [];
  const [copied, setCopied] = useState(false);

  const handleCopyPix = () => {
    if (pixData?.pixKey) {
      navigator.clipboard.writeText(pixData.pixKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        title="Carteira"
        description="Gerencie seu saldo e movimentações."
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
            <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100 p-6 dark:border-amber-800 dark:from-amber-900/20 dark:to-amber-800/20">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-500 p-2">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-amber-700 dark:text-amber-400">
                    Sua Chave PIX
                  </h3>
                  <p className="text-xs text-amber-600/80 dark:text-amber-400/80">
                    Depósito rápido e seguro
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 rounded-lg bg-white p-2 dark:bg-black/20">
                  <span className="flex-1 font-mono text-sm text-amber-900 dark:text-amber-100">
                    {pixData?.pixKey || "000.000.000-00"}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleCopyPix}
                    disabled={!pixData?.pixKey}
                    className="h-8 w-8 p-0"
                  >
                    {copied ? <Copy className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  {copied ? "Chave PIX copiada!" : "Copie a chave e use no aplicativo do seu banco."}
                </p>
              </div>
            </div>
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
