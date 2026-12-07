// Made by Hexo
import { z } from "zod";
import { MAX_MONEY_CENTS } from "./limits";

export const PROPOSAL_STATUSES = [
  "PENDING",
  "ACCEPTED",
  "REJECTED",
] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

export const createProposalSchema = z.object({
  priceCents: z
    .number()
    .int()
    .min(100, "O valor deve ser de pelo menos R$ 1,00.")
    .max(MAX_MONEY_CENTS, "O valor excede o limite máximo permitido."),
  message: z
    .string()
    .trim()
    .min(20, "A proposta deve ter pelo menos 20 caracteres.")
    .max(3000, "A mensagem deve ter no máximo 3000 caracteres."),
  estimatedDays: z
    .number()
    .int()
    .min(1, "Informe pelo menos 1 dia.")
    .max(365, "Prazo máximo de 365 dias."),
});

export type CreateProposalInput = z.infer<typeof createProposalSchema>;

export type ProposalListItem = {
  id: string;
  message: string;
  priceCents: number;
  estimatedDays: number;
  status: ProposalStatus;
  createdAt: string;
  freelancer: {
    id: string;
    name: string;
    avatarUrl: string | null;
    skills: string[];
  };
};

export type ProposalDetail = ProposalListItem & {
  project: {
    id: string;
    title: string;
    category: string;
    budgetCents: number;
    description: string;
  };
};
