import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowDownLeft, ArrowUpRight, Wallet as WalletIcon } from "lucide-react";
import { cn } from "../lib/cn";
import { Button } from "../components/ui/Button";
import { Alert } from "../components/ui/Alert";
import { Avatar } from "../components/ui/Avatar";
import { PercentageLoader } from "../components/ui/PercentageLoader";

type TransactionItem = {
  id: string;
  type: string;
  amountCents: number;
  description: string;
  createdAt: string;
};

type WalletBalance = {
  balanceCents: number;
  transactions: TransactionItem[];
};

function formatCents(value: number): string {
  return `R$ ${(value / 100).toLocaleString("pt-BR")}`;
}

function typeLabel(type: string): string {
  const map: Record<string, string> = {
    DEPOSIT: "Depósito",
    RELEASE: "Liberação",
    REFUND: "Reembolso",
    ESCROW: "Garantia",
  };
  return map[type] ?? type;
}

function typeClasses(type: string): string {
  const map: Record<string, string> = {
    DEPOSIT: "text-success",
    RELEASE: "text-primary",
    REFUND: "text-warning",
    ESCROW: "text-muted-foreground",
  };
  return map[type] ?? "";
}

function typeIcon(type: string) {
  if (type === "DEPOSIT" || type === "REFUND") return ArrowDownLeft;
  if (type === "RELEASE") return ArrowUpRight;
  return WalletIcon;
}

export function WalletPage() {
  const queryClient = useQueryClient();
  const [depositAmount, setDepositAmount] = useState("");
  const [depositProgress, setDepositProgress] = useState<number | undefined>(undefined);
  const [alert, setAlert] = useState<{ type: "error"; message: string } | null>(null);

  const { data, isLoading } = useQuery<WalletBalance>({
    queryKey: ["wallet-balance"],
    queryFn: async () => {
      const resp = await fetch("/api/wallet/balance");
      if (!resp.ok) throw new Error("Falha ao carregar carteira");
      return resp.json();
    },
  });

  const depositMutation = useMutation<unknown, Error, number, { interval: ReturnType<typeof setInterval> }>({
    mutationFn: async (amountCents: number) => {
      const resp = await fetch("/api/wallet/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ amountCents }),
      });
      if (!resp.ok) {
        const body = await resp.json();
        throw new Error(body.error?.message ?? "Falha no depósito");
      }
      return resp.json();
    },
    onMutate: () => {
      setDepositProgress(0);
      const interval = setInterval(() => {
        setDepositProgress((prev) => {
          if (prev === undefined || prev >= 90) return prev;
          return prev + 15;
        });
      }, 300);
      return { interval };
    },
    onSuccess: () => {
      setDepositProgress(undefined);
      queryClient.invalidateQueries({ queryKey: ["wallet-balance"] });
      setDepositAmount("");
      setAlert(null);
    },
    onError: (error: Error) => {
      setDepositProgress(undefined);
      setAlert({ type: "error", message: error.message });
    },
    onSettled: (_data, _error, context) => {
      setDepositProgress(undefined);
      const interval = (context as unknown as { interval: ReturnType<typeof setInterval> })?.interval;
      if (interval) clearInterval(interval);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountCents = Math.round(Number(depositAmount) * 100);
    if (amountCents < 100) {
      setAlert({ type: "error", message: "O depósito deve ser de pelo menos R$ 1,00." });
      return;
    }
    depositMutation.mutate(amountCents);
  };

  const balance = data?.balanceCents ?? 0;
  const transactions = data?.transactions ?? [];

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Carteira</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gerencie seu saldo, depósitos e movimentações.
        </p>
      </div>

      {/* Balance card */}
      <div className="overflow-hidden rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-link">
            <WalletIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Saldo disponível</p>
            <p className="text-3xl font-bold text-foreground">
              {isLoading ? (
                <span className="inline-block h-9 w-32 animate-pulse rounded bg-muted" />
              ) : (
                formatCents(balance)
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Deposit form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Depositar</h2>
        <div className="flex gap-3">
          <input
            type="number"
            step="0.01"
            min="1"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            placeholder="Valor em reais (ex: 100,00)"
            className="flex-1 rounded-lg border border-border bg-card px-4 py-2.5 text-foreground outline-none transition-colors focus:border-primary"
          />
          <Button type="submit" variant="primary" isLoading={depositMutation.isPending}>
            Depositar
          </Button>
        </div>
        {alert && (
          <Alert variant={alert.type === "error" ? "error" : "success"}>
            {alert.message}
          </Alert>
        )}
        {depositProgress !== undefined && (
          <div className="rounded-lg border bg-muted/30 pt-1">
            <PercentageLoader
              percentage={depositProgress}
              variant="brand"
              showLabel
              label={depositProgress >= 90 ? "Finalizando…" : `Processando… ${depositProgress}%`}
            />
          </div>
        )}
      </form>

      {/* Transaction list */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-foreground">Extrato</h2>
        {transactions.length === 0 ? (
          <div className="rounded-xl border border-dashed p-12 text-center">
            <p className="text-muted-foreground">Nenhuma movimentação ainda.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => {
              const Icon = typeIcon(tx.type);
              return (
                <div
                  key={tx.id}
                  className="flex items-center gap-3 rounded-xl border bg-card p-4"
                >
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-lg",
                      tx.type === "DEPOSIT" && "bg-success/10 text-success",
                      tx.type === "RELEASE" && "bg-primary/10 text-primary",
                      tx.type === "REFUND" && "bg-warning/10 text-warning",
                      tx.type === "ESCROW" && "bg-muted-foreground/10 text-muted-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground">{typeLabel(tx.type)}</p>
                    <p className="truncate text-sm text-muted-foreground">{tx.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(tx.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <p
                    className={cn(
                      "shrink-0 font-semibold",
                      tx.type === "DEPOSIT" || tx.type === "REFUND"
                        ? "text-success"
                        : "text-danger",
                    )}
                  >
                    {tx.type === "DEPOSIT" || tx.type === "REFUND" ? "+" : "-"}
                    {formatCents(tx.amountCents)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
