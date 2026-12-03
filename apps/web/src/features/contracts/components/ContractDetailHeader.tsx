import type { ContractDetail } from "@fastwork/shared";
import { ArrowLeft, CalendarDays, Clock, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCents, formatDate } from "../../../lib/formatters";
import { contractStatus } from "../../../lib/status";
import { StatusPill } from "./StatusPill";

type ContractDetailHeaderProps = {
  contract: ContractDetail;
};

/** Contract identity block: title, amount, status, deadline and revisions. */
export function ContractDetailHeader({ contract }: ContractDetailHeaderProps) {
  const status = contractStatus(contract.status);

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-3">
          <Link
            to="/contratos"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar aos contratos
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill label={status.label} className={status.className} />
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Contrato #{contract.id.slice(0, 8)}
            </span>
          </div>
          <h1 className="break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {contract.projectTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Prazo: {formatDate(contract.deadline)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" aria-hidden="true" />
              Revisões usadas: {contract.revisionsUsed}
            </span>
          </div>
        </div>

        <div className="shrink-0 rounded-xl bg-surface px-4 py-3 ring-1 ring-inset ring-border sm:text-right">
          <p className="text-xs text-muted-foreground">Valor do contrato</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-primary">
            {formatCents(contract.amountCents)}
          </p>
        </div>
      </div>
    </section>
  );
}
