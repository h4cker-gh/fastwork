// Made by Hexo
import { prisma } from "../../db/prisma";
import type {
  CreateProjectInput,
  ProjectFiltersInput,
  UpdateProjectInput,
  ProjectListItem,
  ProjectDetail,
} from "@fastwork/shared";
import { AppError } from "../../lib/errors";
import { getBalance } from "../wallet/wallet.service";

const projectListItemSelect = {
  id: true,
  title: true,
  description: true,
  category: true,
  budgetCents: true,
  deadline: true,
  status: true,
  createdAt: true,
  client: {
    select: {
      id: true,
      name: true,
      avatarUrl: true,
    },
  },
} as const;

function toListItem(project: any): ProjectListItem {
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    category: project.category,
    budgetCents: project.budgetCents,
    deadline: project.deadline.toISOString().split("T")[0] + "T00:00:00.000Z",
    status: project.status,
    createdAt: project.createdAt.toISOString(),
    client: {
      id: project.client.id,
      name: project.client.name,
      avatarUrl: project.client.avatarUrl,
    },
  };
}

function toDetail(project: any): ProjectDetail {
  const base = toListItem(project);

  if (project.contract && project.contract.status !== "CANCELLED") {
    return {
      ...base,
      freelancer: {
        id: project.contract.freelancer.id,
        name: project.contract.freelancer.name,
        avatarUrl: project.contract.freelancer.avatarUrl,
      },
    };
  }

  return base;
}

/** Creates a project for the given client (with wallet balance validation). */
export async function createProject(
  clientId: string,
  input: CreateProjectInput,
  skipWalletCheck = false,
): Promise<ProjectDetail> {
  // Validate wallet balance before creating project (skip in test mode)
  if (!skipWalletCheck) {
    const wallet = await getBalance(clientId);
    
    if (wallet.balanceCents < input.budgetCents) {
      throw new AppError(
        400,
        "INSUFFICIENT_FUNDS",
        "Saldo insuficiente na carteira para publicar este projeto. Saldo necessário: " + 
          new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(input.budgetCents / 100),
      );
    }
  }

  const project = await prisma.project.create({
    data: {
      clientId,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category.trim(),
      budgetCents: input.budgetCents,
      deadline: input.deadline,
      status: "OPEN",
    },
    select: {
      ...projectListItemSelect,
      client: { select: { id: true, name: true, avatarUrl: true } },
      contract: {
        select: {
          status: true,
          freelancer: { select: { id: true, name: true, avatarUrl: true } },
        },
      },
    },
  });

  return toDetail(project);
}

/** Returns paginated projects with optional filters. */
export async function getProjects(filters: ProjectFiltersInput) {
  const where: any = {};

  if (filters.category) {
    where.category = filters.category;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  const order: any = {};

  switch (filters.sortBy) {
    case "deadline":
      order.deadline = "asc";
      break;
    case "budget":
      order.budgetCents = "desc";
      break;
    default:
      order.createdAt = "desc";
  }

  const items = await prisma.project.findMany({
    where,
    select: projectListItemSelect,
    orderBy: order,
    skip: (filters.page - 1) * filters.limit,
    take: filters.limit,
  });

  const total = await prisma.project.count({ where });

  return {
    items: items.map(toListItem),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      pages: Math.ceil(total / filters.limit),
    },
  };
}

/** Returns a project with freelancer info (if assigned via contract). */
export async function getProjectWithDetails(projectId: string): Promise<ProjectDetail | null> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      ...projectListItemSelect,
      contract: {
        select: {
          status: true,
          freelancer: { select: { id: true, name: true, avatarUrl: true } },
        },
      },
    },
  });

  if (!project) return null;

  return toDetail(project);
}

/** Updates a project (owner only). */
export async function updateProject(
  userId: string,
  projectId: string,
  input: UpdateProjectInput,
): Promise<ProjectDetail> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { clientId: true, status: true },
  });

  if (!project) {
    throw new AppError(404, "NOT_FOUND", "Projeto não encontrado.");
  }

  if (project.clientId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o dono do projeto pode editar.");
  }

  if (project.status !== "OPEN") {
    throw new AppError(409, "CONFLICT", "Não é possível editar projetos em andamento ou finalizados.");
  }

  const data: any = {};

  if (input.title !== undefined) data.title = input.title.trim();
  if (input.description !== undefined) data.description = input.description.trim();
  if (input.category !== undefined) data.category = input.category.trim();
  if (input.budgetCents !== undefined) data.budgetCents = input.budgetCents;
  if (input.deadline !== undefined) data.deadline = input.deadline;

  const updated = await prisma.project.update({
    where: { id: projectId },
    data,
    select: {
      ...projectListItemSelect,
      client: { select: { id: true, name: true, avatarUrl: true } },
      contract: {
        select: {
          status: true,
          freelancer: { select: { id: true, name: true, avatarUrl: true } },
        },
      },
    },
  });

  return toDetail(updated);
}

/** Deletes a project (owner only). */
export async function deleteProject(userId: string, projectId: string): Promise<void> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { clientId: true, status: true },
  });

  if (!project) {
    throw new AppError(404, "NOT_FOUND", "Projeto não encontrado.");
  }

  if (project.clientId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o dono do projeto pode deletar.");
  }

  if (project.status !== "OPEN") {
    throw new AppError(409, "CONFLICT", "Não é possível deletar projetos em andamento ou finalizados.");
  }

  await prisma.project.delete({ where: { id: projectId } });
}

/** Returns all projects owned by the user. */
export async function getMyProjects(userId: string) {
  const projects = await prisma.project.findMany({
    where: { clientId: userId },
    select: {
      ...projectListItemSelect,
      contract: {
        select: {
          status: true,
          freelancer: { select: { id: true, name: true, avatarUrl: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return projects.map(toListItem);
}

/** Updates project status with state machine validation. */
export async function updateProjectStatus(
  userId: string,
  projectId: string,
  newStatus: string,
): Promise<ProjectDetail> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { clientId: true, status: true },
  });

  if (!project) {
    throw new AppError(404, "NOT_FOUND", "Projeto não encontrado.");
  }

  if (project.clientId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o dono do projeto pode alterar o status.");
  }

  const { PROJECT_TRANSITIONS } = await import("@fastwork/shared");

  const currentStatus = project.status as keyof typeof PROJECT_TRANSITIONS;
  const allowed = PROJECT_TRANSITIONS[currentStatus] ?? [];

  if (!allowed.includes(newStatus as any)) {
    throw new AppError(409, "INVALID_TRANSITION", `Não é possível transição de ${project.status} para ${newStatus}.`);
  }

  const data: any = { status: newStatus };

  const updated = await prisma.project.update({
    where: { id: projectId },
    data,
    select: {
      ...projectListItemSelect,
      client: { select: { id: true, name: true, avatarUrl: true } },
      contract: {
        select: {
          status: true,
          freelancer: { select: { id: true, name: true, avatarUrl: true } },
        },
      },
    },
  });

  return toDetail(updated);
}
