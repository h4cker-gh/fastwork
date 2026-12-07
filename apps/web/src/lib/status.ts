import {
  contractStatusLabels,
  type ContractStatus,
  type ProjectStatus,
  type ProposalStatus,
} from "@fastwork/shared";

export const projectStatusLabels: Record<ProjectStatus, string> = {
  OPEN: "Aberto",
  IN_PROGRESS: "Em andamento",
  DELIVERED: "Entregue",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
};

export const proposalStatusLabels: Record<ProposalStatus, string> = {
  PENDING: "Pendente",
  ACCEPTED: "Aceita",
  REJECTED: "Rejeitada",
};

export const contractStatusClasses: Record<ContractStatus, string> = {
  PENDING_ACCEPTANCE: "bg-info/15 text-info ring-info/25",
  AWAITING_DEPOSIT: "bg-warning/15 text-warning ring-warning/25",
  FUNDED: "bg-info/15 text-info ring-info/25",
  IN_PROGRESS: "bg-primary/15 text-primary ring-primary/25",
  DELIVERED: "bg-info/15 text-info ring-info/25",
  REVISION: "bg-warning/15 text-warning ring-warning/25",
  DISPUTED: "bg-danger/15 text-danger ring-danger/25",
  COMPLETED: "bg-success/15 text-success ring-success/25",
  CANCELLED: "bg-danger/15 text-danger ring-danger/25",
};

export const projectStatusClasses: Record<ProjectStatus, string> = {
  OPEN: "bg-success/15 text-success ring-success/25",
  IN_PROGRESS: "bg-warning/15 text-warning ring-warning/25",
  DELIVERED: "bg-info/15 text-info ring-info/25",
  COMPLETED: "bg-muted text-muted-foreground ring-border",
  CANCELLED: "bg-danger/15 text-danger ring-danger/25",
};

export const proposalStatusClasses: Record<ProposalStatus, string> = {
  PENDING: "bg-warning/15 text-warning ring-warning/25",
  ACCEPTED: "bg-success/15 text-success ring-success/25",
  REJECTED: "bg-danger/15 text-danger ring-danger/25",
};

type StatusLookup<T extends string> = {
  labels: Record<T, string>;
  classes: Record<T, string>;
};

function lookupStatus<T extends string>(
  lookup: StatusLookup<T>,
  status: string,
): { label: string; className: string } {
  return {
    label: lookup.labels[status as T] ?? status,
    className: lookup.classes[status as T] ?? "bg-muted text-muted-foreground ring-border",
  };
}

export const projectStatus = (status: string) =>
  lookupStatus({ labels: projectStatusLabels, classes: projectStatusClasses }, status);

export const contractStatus = (status: string) =>
  lookupStatus({ labels: contractStatusLabels, classes: contractStatusClasses }, status);

export const proposalStatus = (status: string) =>
  lookupStatus({ labels: proposalStatusLabels, classes: proposalStatusClasses }, status);
