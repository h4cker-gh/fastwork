// Made by Hexo
import { z } from "zod";
import { MAX_MONEY_CENTS, MAX_PAGE } from "./limits";

export const createProjectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "O título deve ter pelo menos 5 caracteres.")
    .max(120, "O título deve ter no máximo 120 caracteres."),
  description: z
    .string()
    .trim()
    .min(20, "A descrição deve ter pelo menos 20 caracteres.")
    .max(5000, "A descrição deve ter no máximo 5000 caracteres."),
  category: z
    .string()
    .trim()
    .min(1, "Informe a categoria do projeto.")
    .max(60, "A categoria deve ter no máximo 60 caracteres."),
  budgetCents: z
    .number()
    .int()
    .min(100, "O orçamento deve ser de pelo menos R$ 1,00.")
    .max(MAX_MONEY_CENTS, "O orçamento excede o limite máximo permitido."),
  deadline: z.coerce.date(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "O título deve ter pelo menos 5 caracteres.")
    .max(120, "O título deve ter no máximo 120 caracteres.")
    .optional(),
  description: z
    .string()
    .trim()
    .min(20, "A descrição deve ter pelo menos 20 caracteres.")
    .max(5000, "A descrição deve ter no máximo 5000 caracteres.")
    .optional(),
  category: z
    .string()
    .trim()
    .min(1, "Informe a categoria do projeto.")
    .max(60, "A categoria deve ter no máximo 60 caracteres.")
    .optional(),
  budgetCents: z
    .number()
    .int()
    .min(100, "O orçamento deve ser de pelo menos R$ 1,00.")
    .max(MAX_MONEY_CENTS, "O orçamento excede o limite máximo permitido.")
    .optional(),
  deadline: z.coerce.date().optional(),
});

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export const projectFiltersSchema = z.object({
  category: z.string().trim().max(60).optional(),
  status: z.string().trim().max(20).optional(),
  sortBy: z.enum(["newest", "deadline", "budget"]).optional(),
  page: z.coerce
    .number()
    .int()
    .min(1, "A página deve ser maior que zero.")
    .max(MAX_PAGE, "Número de página inválido.")
    .default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type ProjectFiltersInput = z.infer<typeof projectFiltersSchema>;

// Project status machine
export const PROJECT_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "DELIVERED",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

// Project shape returned by the API
export type ProjectListItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  budgetCents: number;
  deadline: string;
  status: ProjectStatus;
  createdAt: string;
  client: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
};

export type ProjectDetail = ProjectListItem & {
  freelancer?: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
};

// Status transition rules
export const PROJECT_TRANSITIONS: Record<ProjectStatus, ProjectStatus[]> = {
  OPEN: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["DELIVERED"],
  DELIVERED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};
