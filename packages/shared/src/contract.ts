// Made by Hexo
import { z } from "zod";

export const CONTRACT_STATUSES = [
  "AWAITING_DEPOSIT",
  "FUNDED",
  "IN_PROGRESS",
  "DELIVERED",
  "REVISION",
  "COMPLETED",
  "CANCELLED",
] as const;
export type ContractStatus = (typeof CONTRACT_STATUSES)[number];

export const contractStatusLabels: Record<ContractStatus, string> = {
  AWAITING_DEPOSIT: "Aguardando depósito",
  FUNDED: "Financeiro bloqueado",
  IN_PROGRESS: "Em andamento",
  DELIVERED: "Entregue",
  REVISION: "Em revisão",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
};

// Contract status transition rules
export const CONTRACT_TRANSITIONS: Record<ContractStatus, ContractStatus[]> = {
  AWAITING_DEPOSIT: ["FUNDED", "CANCELLED"],
  FUNDED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["DELIVERED", "REVISION"],
  DELIVERED: ["COMPLETED", "REVISION"],
  REVISION: ["IN_PROGRESS", "COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

// Shared Zod schemas for contracts (no mutation from shared yet)
export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .max(2000)
    .optional(),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

export type ContractListItem = {
  id: string;
  amountCents: number;
  status: ContractStatus;
  projectTitle: string;
  deadline: string;
  createdAt: string;
  clientId: string;
  freelancerId: string;
  partner: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
};

export type ContractDetail = {
  id: string;
  amountCents: number;
  status: ContractStatus;
  projectTitle: string;
  projectDescription: string;
  deadline: string;
  deliveredAt: string | null;
  approvedAt: string | null;
  revisionsUsed: number;
  createdAt: string;
  updatedAt: string;
  client: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  freelancer: {
    id: string;
    name: string;
    avatarUrl: string | null;
    skills: string[];
  };
  proposal: {
    message: string;
    priceCents: number;
    estimatedDays: number;
  };
};
