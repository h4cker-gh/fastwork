import type { ContractDetail, ContractStatus } from "@fastwork/shared";
import { useMutation } from "@tanstack/react-query";
import {
  BadgeCheck,
  CheckCircle2,
  Scale,
  Undo2,
  XCircle,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { showToast } from "../../../components/ui/Toast";
import { ApiError, apiRequest } from "../../../lib/api";

type ContractAction = {
  key: string;
  label: string;
  icon: typeof Zap;
  path: string;
  method: "POST" | "PATCH";
  body?: unknown;
  variant?: "primary" | "secondary" | "ghost";
  confirm?: string;
  successTitle: string;
  successDescription?: string;
};

type ContractActionPanelProps = {
  contract: ContractDetail;
  isClient: boolean;
  isFreelancer: boolean;
  isAdmin?: boolean;
  onUpdated: () => void;
};

function buildActions(
  contract: ContractDetail,
  isClient: boolean,
  isFreelancer: boolean,
  isAdmin: boolean,
): ContractAction[] {
  const actions: ContractAction[] = [];
  const status = contract.status as ContractStatus;

  if (status === "PENDING_ACCEPTANCE") {
    if (isFreelancer) {
      actions.push({
        key: "accept-contract",
        label: "Aceitar contrato",
        icon: CheckCircle2,
        path: "/status",
        method: "PATCH",
        body: { status: "AWAITING_DEPOSIT" },
        successTitle: "Contrato aceito",
        successDescription: "Agora o cliente precisa bloquear o pagamento do projeto.",
      });
      actions.push({
        key: "decline-contract",
        label: "Recusar contrato",
        icon: XCircle,
        path: "/status",
        method: "PATCH",
        body: { status: "CANCELLED" },
        variant: "secondary",
        confirm: "Recusar este contrato? O projeto voltará a aceitar propostas.",
        successTitle: "Contrato recusado",
      });
    }

    if (isClient) {
      actions.push({
        key: "cancel",
        label: "Cancelar contrato",
        icon: XCircle,
        path: "/cancel",
        method: "POST",
        variant: "secondary",
        confirm: "Cancelar este contrato? O projeto voltará a aceitar propostas.",
        successTitle: "Contrato cancelado",
      });
    }
  }

  if (isClient && status === "AWAITING_DEPOSIT") {
    actions.push({
      key: "fund",
      label: "Bloquear pagamento",
      icon: BadgeCheck,
      path: "/status",
      method: "PATCH",
      body: { status: "FUNDED" },
      successTitle: "Pagamento bloqueado",
      successDescription: "O valor foi reservado da sua carteira e ficará protegido.",
    });
    actions.push({
      key: "cancel",
      label: "Cancelar contrato",
      icon: XCircle,
      path: "/cancel",
      method: "POST",
      variant: "secondary",
      confirm: "Cancelar este contrato? O projeto voltará a aceitar propostas.",
      successTitle: "Contrato cancelado",
    });
  }

  if (isClient && status === "FUNDED") {
    actions.push({
      key: "cancel",
      label: "Cancelar e reembolsar",
      icon: XCircle,
      path: "/cancel",
      method: "POST",
      variant: "secondary",
      confirm: "Cancelar o contrato e devolver o valor para a sua carteira?",
      successTitle: "Contrato cancelado",
      successDescription: "O valor bloqueado voltou para a sua carteira.",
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
      successTitle: "Trabalho iniciado",
    });
  }

  if (isFreelancer && status === "IN_PROGRESS") {
    actions.push({
      key: "deliver",
      label: "Entregar projeto",
      icon: CheckCircle2,
      path: "/deliver",
      method: "POST",
      successTitle: "Entrega enviada",
      successDescription: "O cliente tem 7 dias para aprovar ou pedir revisão.",
    });
  }

  if (isClient && status === "DELIVERED") {
    actions.push({
      key: "approve",
      label: "Aprovar e liberar pagamento",
      icon: BadgeCheck,
      path: "/approve",
      method: "POST",
      successTitle: "Pagamento liberado",
      successDescription: "O valor protegido foi transferido para o freelancer.",
    });
    actions.push({
      key: "revision",
      label: "Solicitar revisão",
      icon: Undo2,
      path: "/revision",
      method: "POST",
      variant: "secondary",
      successTitle: "Revisão solicitada",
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
      successTitle: "Trabalho retomado",
    });
  }

  const canDispute =
    (isClient || isFreelancer) &&
    (status === "IN_PROGRESS" || status === "DELIVERED" || status === "REVISION");

  if (canDispute) {
    actions.push({
      key: "dispute",
      label: "Abrir disputa",
      icon: Scale,
      path: "/dispute",
      method: "POST",
      variant: "ghost",
      confirm:
        "Abrir uma disputa? A mediação da plataforma vai analisar o caso antes de liberar o pagamento.",
      successTitle: "Disputa aberta",
      successDescription:
        "A equipe de mediação vai analisar o caso e decidir entre liberar o pagamento ou reembolsar o cliente.",
    });
  }

  if (isAdmin && status === "DISPUTED") {
    actions.push({
      key: "resolve-release",
      label: "Liberar pagamento ao freelancer",
      icon: BadgeCheck,
      path: "/resolve",
      method: "POST",
      body: { resolution: "RELEASE" },
      confirm: "Liberar o valor bloqueado para o freelancer e concluir o contrato?",
      successTitle: "Disputa resolvida",
      successDescription: "O pagamento foi liberado para o freelancer.",
    });
    actions.push({
      key: "resolve-refund",
      label: "Reembolsar o cliente",
      icon: Undo2,
      path: "/resolve",
      method: "POST",
      body: { resolution: "REFUND" },
      variant: "secondary",
      confirm: "Devolver o valor bloqueado ao cliente e cancelar o contrato?",
      successTitle: "Disputa resolvida",
      successDescription: "O valor foi reembolsado ao cliente.",
    });
  }

  return actions;
}

/** Role-aware contract action buttons backed by the status machine. */
export function ContractActionPanel({
  contract,
  isClient,
  isFreelancer,
  isAdmin = false,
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
      return action;
    },
    onSuccess: (action) => {
      setError(null);
      showToast({
        variant: "success",
        title: action.successTitle,
        description: action.successDescription,
      });
      onUpdated();
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof ApiError
          ? mutationError.message
          : "Não foi possível concluir a ação.";
      setError(message);
      showToast({ variant: "error", title: "Ação não concluída", description: message });
    },
    onSettled: () => setPendingKey(null),
  });

  const actions = buildActions(contract, isClient, isFreelancer, isAdmin);

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Ações
      </h2>

      {contract.status === "DISPUTED" && (
        <div className="mt-3">
          <Alert>
            Este contrato está em disputa. Nossa mediação (humana ou automatizada) vai
            analisar as duas versões antes de liberar o pagamento ou reembolsar o cliente.
          </Alert>
        </div>
      )}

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
                if (action.confirm && !window.confirm(action.confirm)) {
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
