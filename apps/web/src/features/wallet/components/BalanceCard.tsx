import { Wallet } from "lucide-react";
import { formatCents } from "../../../lib/formatters";

type BalanceCardProps = {
  balanceCents: number;
  transactionCount: number;
};

/** Highlight card with the available wallet balance. */
export function BalanceCard({ balanceCents, transactionCount }: BalanceCardProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-ink to-[#162235] p-6 text-ink-foreground sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-primary/20 blur-3xl"
      />
      <div className="relative">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-brand-foreground ring-1 ring-inset ring-brand/40">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-ink-foreground/60">
              Saldo disponível
            </p>
            <p className="text-sm text-ink-foreground/75">Carteira Fastwork</p>
          </div>
        </div>

        <p className="mt-6 text-3xl font-bold tabular-nums sm:text-4xl">
          {formatCents(balanceCents)}
        </p>
        <p className="mt-1 text-sm text-ink-foreground/60">
          {transactionCount} {transactionCount === 1 ? "movimentação" : "movimentações"} no extrato
        </p>
      </div>
    </section>
  );
}
