import type { ContractDetail, ContractStatus } from "@fastwork/shared";
import { useMutation } from "@tanstack/react-query";
import { BadgeCheck, CheckCircle2, Undo2, XCircle, Zap } from "lucide-react";
import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { ApiError, apiRequest } from "../../../lib/api";

type ContractAction = {
  key: string;
  label: string;
  icon: typeof Zap;
  path: string;
  method: "POST" | "PATCH";
  body?: unknown;
  variant?: "primary" | "secondary" | "ghost";
};

type ContractActionPanelProps = {
  contract: ContractDetail;
  isClient: boolean;
  isFreelancer: boolean;
  onUpdated: () => void;
};

function buildActions(
  contract: ContractDetail,
  isClient: boolean,
  isFreelancer: boolean,
): ContractAction[] {
  const actions: ContractAction[] = [];
  const status = contract.status as ContractStatus;

  if (isClient && status === "AWAITING_DEPOSIT") {
    actions.push({
      key: "fund",
      label: "Confirmar pagamento",
      icon: BadgeCheck,
      path: "/status",
      method: "PATCH",
      body: { status: "FUNDED" },
    });
  }

  if (isClient && (status === "AWAITING_DEPOSIT" || status === "FUNDED")) {
    actions.push({
      key: "cancel",
      label: "Cancelar contrato",
      icon: XCircle,
      path: "/cancel",
      method: "POST",
      variant: "secondary",
    });
  }

  if (isFreelancer && status === "FUNDED") {
    actions.push({
      key: "start",
      label: "Iniciar trabalho",
      icon: Zap,
      path: "/status",
      method: "PATCH",
      body: { status: "IN_PROGRESS" },
    });
  }

  if (isFreelancer && status === "IN_PROGRESS") {
    actions.push({
      key: "deliver",
      label: "Entregar projeto",
      icon: CheckCircle2,
      path: "/deliver",
      method: "POST",
    });
  }

  if (isClient && status === "DELIVERED") {
    actions.push({
      key: "approve",
      label: "Aprovar entrega",
      icon: BadgeCheck,
      path: "/approve",
      method: "POST",
    });
    actions.push({
      key: "revision",
      label: "Solicitar revisão",
      icon: Undo2,
      path: "/revision",
      method: "POST",
      variant: "secondary",
    });
  }

  if (isFreelancer && status === "REVISION") {
    actions.push({
      key: "resume",
      label: "Retomar trabalho",
      icon: Undo2,
      path: "/status",
      method: "PATCH",
      body: { status: "IN_PROGRESS" },
    });
  }

  return actions;
}

/** Role-aware contract action buttons backed by the status machine. */
export function ContractActionPanel({
  contract,
  isClient,
  isFreelancer,
  onUpdated,
}: ContractActionPanelProps) {
  const [error, setError] = useState<string | null>(null);
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  const runAction = useMutation({
    mutationFn: async (action: ContractAction) => {
      setPendingKey(action.key);
      await apiRequest<{ contract: ContractDetail }>(
        `/contracts/${contract.id}${action.path}`,
        { method: action.method, body: action.body ?? {} },
      );
    },
    onSuccess: () => {
      setError(null);
      onUpdated();
    },
    onError: (mutationError) => {
      setError(
        mutationError instanceof ApiError
          ? mutationError.message
          : "Não foi possível concluir a ação.",
      );
    },
    onSettled: () => setPendingKey(null),
  });

  const actions = buildActions(contract, isClient, isFreelancer);

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Ações
      </h2>

      {actions.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Nenhuma ação disponível para o seu papel neste status.
        </p>
      ) : (
        <div className="mt-3 flex flex-col gap-2">
          {actions.map((action) => (
            <Button
              key={action.key}
              variant={action.variant ?? "primary"}
              onClick={() => {
                if (action.key === "cancel" && !window.confirm("Cancelar este contrato?")) {
                  return;
                }
                runAction.mutate(action);
              }}
              isLoading={runAction.isPending && pendingKey === action.key}
              className="w-full justify-start"
            >
              <action.icon className="h-4 w-4" aria-hidden="true" />
              {action.label}
            </Button>
          ))}
        </div>
      )}

      {error && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}
    </section>
  );
}
