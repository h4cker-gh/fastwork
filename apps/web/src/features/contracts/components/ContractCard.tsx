import type { ContractListItem } from "@fastwork/shared";
import { ArrowUpRight, CalendarDays, Link as LinkIcon, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar } from "../../../components/ui/Avatar";
import { formatCents, formatDate } from "../../../lib/formatters";
import { contractStatus } from "../../../lib/status";
import { StatusPill } from "./StatusPill";
import { ReportButton } from "../../../features/reporting/components/ReportButton";

type ContractCardProps = {
  contract: ContractListItem;
  currentUserId?: string;
};

/** Contract summary row with role, partner, amount, and status. */
export function ContractCard({ contract, currentUserId }: ContractCardProps) {
  const status = contractStatus(contract.status);
  const roleLabel = contract.clientId === currentUserId ? "Como cliente" : "Como freelancer";

  return (
    <Link
      to={`/contratos/${contract.id}`}
      className="group block rounded-2xl border border-border bg-card p-5 transition-colors hover:border-border-hover hover:bg-surface/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {roleLabel}
          </p>
          <h2 className="break-words font-semibold text-foreground">{contract.projectTitle}</h2>
          <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
            <Link
              to={`/perfil/${contract.partner.id}`}
              className="flex items-center gap-2 hover:text-foreground"
            >
              <Avatar name={contract.partner.name} src={contract.partner.avatarUrl} size="sm" />
              <UserRound className="hidden h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">com {contract.partner.name}</span>
            </Link>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <div className="flex flex-col items-end gap-1">
            <p className="text-lg font-bold tabular-nums text-primary">
              {formatCents(contract.amountCents)}
            </p>
            <StatusPill label={status.label} className={status.className} />
          </div>
          <ReportButton type="contract" id={contract.id} variant="ghost" size="sm" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          Prazo: {formatDate(contract.deadline)}
        </span>
        <span>Criado em {formatDate(contract.createdAt)}</span>
        <span className="ml-auto inline-flex items-center gap-1 text-primary opacity-0 transition-opacity group-hover:opacity-100">
          Abrir contrato
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
