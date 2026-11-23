import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { cn } from "../lib/cn";

type ContractListItem = {
  id: string;
  amountCents: number;
  status: string;
  projectTitle: string;
  deadline: string;
  createdAt: string;
  partner: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
};

type ContractList = { contracts: ContractListItem[] };

type RoleFilter = "all" | "client" | "freelancer";

function formatCents(value: number): string {
  return `R$ ${(value / 100).toLocaleString("pt-BR")}`;
}

function statusLabel(status: string): string {
  const map: Record<string, string> = {
    AWAITING_DEPOSIT: "Aguardando depósito",
    FUNDED: "Financeiro bloqueado",
    IN_PROGRESS: "Em andamento",
    DELIVERED: "Entregue",
    REVISION: "Em revisão",
    COMPLETED: "Concluído",
    CANCELLED: "Cancelado",
  };
  return map[status] ?? status;
}

function statusClasses(status: string): string {
  const map: Record<string, string> = {
    AWAITING_DEPOSIT: "bg-warning/20 text-warning",
    FUNDED: "bg-info/20 text-info",
    IN_PROGRESS: "bg-primary/20 text-primary",
    DELIVERED: "bg-info/20 text-info",
    REVISION: "bg-warning/20 text-warning",
    COMPLETED: "bg-success/20 text-success",
    CANCELLED: "bg-danger/20 text-danger",
  };
  return map[status] ?? "";
}

export function ContractsListPage() {
  const [role, setRole] = useState<RoleFilter>("all");

  const { data, isLoading } = useQuery<ContractList>({
    queryKey: ["contracts", role],
    queryFn: async () => {
      const resp = await fetch(`/api/contracts?role=${role}`);
      if (!resp.ok) throw new Error("Falha ao carregar contratos");
      return resp.json();
    },
  });

  const contracts = data?.contracts ?? [];

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Contratos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Acompanhe seus contratos ativos e concluídos.
        </p>
      </div>

      {/* Role filter */}
      <div className="flex gap-2">
        {(
          [
            ["all", "Todos"],
            ["client", "Como cliente"],
            ["freelancer", "Como freelancer"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setRole(key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              role === key
                ? "bg-primary text-primary-foreground"
                : "bg-surface text-muted-foreground hover:bg-surface-hover",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          Carregando...
        </div>
      ) : contracts.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <p className="text-muted-foreground">Nenhum contrato encontrado.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {contracts.map((contract) => (
            <Link
              key={contract.id}
              to={`/contratos/${contract.id}`}
              className="block rounded-xl border bg-card p-5 transition-colors hover:border-border-hover"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="font-semibold text-foreground">
                    {contract.projectTitle}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    com {contract.partner.name}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-semibold text-primary">
                    {formatCents(contract.amountCents)}
                  </p>
                  <span
                    className={cn(
                      "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
                      statusClasses(contract.status),
                    )}
                  >
                    {statusLabel(contract.status)}
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                <span>
                  Criado em{" "}
                  {new Date(contract.createdAt).toLocaleDateString("pt-BR")}
                </span>
                <span>
                  Prazo:{" "}
                  {new Date(contract.deadline).toLocaleDateString("pt-BR")}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
