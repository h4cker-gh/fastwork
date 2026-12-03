import type { TransactionItem } from "@fastwork/shared";
import { Receipt } from "lucide-react";
import { EmptyState } from "../../../components/ui/EmptyState";
import { cn } from "../../../lib/cn";
import { formatCents, formatDate } from "../../../lib/formatters";
import { transactionMeta } from "../transactionMeta";

type TransactionListProps = {
  transactions: TransactionItem[];
};

/** Wallet statement rows with credit/debit sign and type icon. */
export function TransactionList({ transactions }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="Nenhuma movimentação ainda"
        description="Depósitos, pagamentos e reembolsos aparecerão no seu extrato."
        className="py-12"
      />
    );
  }

  return (
    <ul className="space-y-2">
      {transactions.map((transaction) => {
        const meta = transactionMeta(transaction.type);
        const Icon = meta.icon;

        return (
          <li
            key={transaction.id}
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"
          >
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
                meta.isCredit
                  ? "bg-success/10 text-success ring-success/20"
                  : "bg-danger/10 text-danger ring-danger/20",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{meta.label}</p>
              <p className="truncate text-sm text-muted-foreground">{transaction.description}</p>
              <p className="text-xs text-muted-foreground">{formatDate(transaction.createdAt)}</p>
            </div>

            <p
              className={cn(
                "shrink-0 text-sm font-semibold tabular-nums sm:text-base",
                meta.isCredit ? "text-success" : "text-danger",
              )}
            >
              {meta.isCredit ? "+" : "−"}
              {formatCents(transaction.amountCents)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
