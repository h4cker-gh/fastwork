// Made by Hexo
import { prisma } from "../../db/prisma";
import type { ContractListItem, ContractDetail } from "@fastwork/shared";
import { AppError } from "../../lib/errors";
import { CONTRACT_TRANSITIONS, type ReviewInput } from "@fastwork/shared";
import { splitSkills } from "../../lib/skills";

const contractListItemSelect = {
  id: true,
  amountCents: true,
  status: true,
  clientId: true,
  freelancerId: true,
  project: { select: { title: true, deadline: true } },
  createdAt: true,
  client: { select: { id: true, name: true, avatarUrl: true } },
  freelancer: { select: { id: true, name: true, avatarUrl: true } },
};

const contractDetailSelect = {
  id: true,
  amountCents: true,
  status: true,
  deliveredAt: true,
  approvedAt: true,
  revisionsUsed: true,
  createdAt: true,
  updatedAt: true,
  clientId: true,
  freelancerId: true,
  project: { select: { title: true, description: true, deadline: true } },
  proposal: {
    select: { message: true, priceCents: true, estimatedDays: true },
  },
  client: { select: { id: true, name: true, avatarUrl: true } },
  freelancer: {
    select: { id: true, name: true, avatarUrl: true, skills: true },
  },
};

function toListItem(contract: any, userId: string): ContractListItem {
  const partner =
    contract.client.id === userId
      ? contract.freelancer
      : contract.client;

  return {
    id: contract.id,
    amountCents: contract.amountCents,
    status: contract.status,
    projectTitle: contract.project.title,
    deadline: contract.project.deadline.toISOString(),
    createdAt: contract.createdAt.toISOString(),
    clientId: contract.clientId,
    freelancerId: contract.freelancerId,
    partner: {
      id: partner.id,
      name: partner.name,
      avatarUrl: partner.avatarUrl,
    },
  };
}

function toDetail(contract: any): ContractDetail {
  return {
    id: contract.id,
    amountCents: contract.amountCents,
    status: contract.status,
    projectTitle: contract.project.title,
    projectDescription: contract.project.description,
    deadline: contract.project.deadline.toISOString(),
    deliveredAt: contract.deliveredAt?.toISOString() ?? null,
    approvedAt: contract.approvedAt?.toISOString() ?? null,
    revisionsUsed: contract.revisionsUsed,
    createdAt: contract.createdAt.toISOString(),
    updatedAt: contract.updatedAt.toISOString(),
    client: {
      id: contract.client.id,
      name: contract.client.name,
      avatarUrl: contract.client.avatarUrl,
    },
    freelancer: {
      id: contract.freelancer.id,
      name: contract.freelancer.name,
      avatarUrl: contract.freelancer.avatarUrl,
      skills: splitSkills(contract.freelancer.skills),
    },
    proposal: {
      message: contract.proposal.message,
      priceCents: contract.proposal.priceCents,
      estimatedDays: contract.proposal.estimatedDays,
    },
  };
}

/** Returns contracts for the given user, optionally filtered by role. */
export async function getContractsForUser(userId: string, roleFilter?: string) {
  const where: any = {};

  if (roleFilter === "client") {
    where.clientId = userId;
  } else if (roleFilter === "freelancer") {
    where.freelancerId = userId;
  } else {
    where.OR = [{ clientId: userId }, { freelancerId: userId }];
  }

  const contracts = await prisma.contract.findMany({
    where,
    select: contractListItemSelect,
    orderBy: { createdAt: "desc" },
  });

  return contracts.map((c) => toListItem(c, userId));
}

/** Returns a single contract with full details. */
export async function getContractById(contractId: string, userId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: contractDetailSelect,
  });

  if (!contract) return null;

  if (contract.clientId !== userId && contract.freelancerId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Acesso negado.");
  }

  return toDetail(contract);
}

/** Updates a contract status with state machine validation. */
export async function updateContractStatus(
  userId: string,
  contractId: string,
  newStatus: string,
  targetContractId?: string,
): Promise<ContractDetail> {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { clientId: true, freelancerId: true, status: true, revisionsUsed: true },
  });

  if (!contract) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  if (contract.clientId !== userId && contract.freelancerId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Acesso negado.");
  }

  const { CONTRACT_TRANSITIONS } = await import("@fastwork/shared");
  const currentStatus = contract.status as keyof typeof CONTRACT_TRANSITIONS;
  const allowed = CONTRACT_TRANSITIONS[currentStatus] ?? [];

  if (!allowed.includes(newStatus as any)) {
    throw new AppError(409, "INVALID_TRANSITION", `Não é possível transição de ${contract.status} para ${newStatus}.`);
  }

  const data: any = { status: newStatus };

  // Track revisions used when going back to IN_PROGRESS from REVISION
  if (newStatus === "IN_PROGRESS" && contract.status === "REVISION") {
    data.revisionsUsed = (contract.revisionsUsed ?? 0) + 1;
  }

  const updated = await prisma.contract.update({
    where: { id: contractId },
    data,
    select: contractDetailSelect,
  });

  return toDetail(updated);
}

/** Freelancer submits delivery for a contract. */
export async function submitDelivery(contractId: string, freelancerId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { freelancerId: true, status: true },
  });

  if (!contract || contract.freelancerId !== freelancerId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o freelancer pode entregar.");
  }

  if (contract.status !== "IN_PROGRESS") {
    throw new AppError(409, "CONFLICT", "Apenas contratos em andamento podem ser entregues.");
  }

  const updated = await prisma.contract.update({
    where: { id: contractId },
    data: { status: "DELIVERED", deliveredAt: new Date() },
    select: contractDetailSelect,
  });

  return toDetail(updated);
}

/** Client approves delivery (marks contract COMPLETED). */
export async function approveDelivery(contractId: string, clientId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { clientId: true, status: true },
  });

  if (!contract || contract.clientId !== clientId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o cliente pode aprovar a entrega.");
  }

  if (contract.status !== "DELIVERED") {
    throw new AppError(409, "CONFLICT", "Apenas entregas pendentes podem ser aprovadas.");
  }

  const updated = await prisma.contract.update({
    where: { id: contractId },
    data: { status: "COMPLETED", approvedAt: new Date() },
    select: contractDetailSelect,
  });

  return toDetail(updated);
}

/** Client requests revision. */
export async function requestRevision(contractId: string, clientId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { clientId: true, status: true },
  });

  if (!contract || contract.clientId !== clientId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o cliente pode solicitar revisão.");
  }

  if (contract.status !== "DELIVERED") {
    throw new AppError(409, "CONFLICT", "Apenas entregas pendentes podem solicitar revisão.");
  }

  const updated = await prisma.contract.update({
    where: { id: contractId },
    data: { status: "REVISION" },
    select: contractDetailSelect,
  });

  return toDetail(updated);
}

/** Cancel a contract (client only, must be AWAITING_DEPOSIT or FUNDED). */
export async function cancelContract(contractId: string, clientId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { clientId: true, status: true },
  });

  if (!contract || contract.clientId !== clientId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o cliente pode cancelar o contrato.");
  }

  if (contract.status !== "AWAITING_DEPOSIT" && contract.status !== "FUNDED") {
    throw new AppError(409, "CONFLICT", "Contratos em andamento não podem ser cancelados diretamente.");
  }

  const updated = await prisma.contract.update({
    where: { id: contractId },
    data: { status: "CANCELLED" },
    select: contractDetailSelect,
  });

  return toDetail(updated);
}

/** Write or update a review for a completed contract. */
export async function writeReview(
  userId: string,
  contractId: string,
  input: ReviewInput,
) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: {
      status: true,
      clientId: true,
      freelancerId: true,
      client: { select: { id: true } },
      freelancer: { select: { id: true } },
    },
  });

  if (!contract || contract.status !== "COMPLETED") {
    throw new AppError(409, "CONFLICT", "Apenas contratos concluídos podem receber avaliações.");
  }

  // Only the non-freelayer (client) can write the review
  const reviewerId = contract.clientId;
  if (reviewerId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o cliente pode avaliar.");
  }

  const existing = await prisma.review.findFirst({
    where: { contractId },
  });

  if (existing) {
    throw new AppError(409, "CONFLICT", "Esta avaliação já existe.");
  }

  const review = await prisma.review.create({
    data: {
      contractId,
      authorId: reviewerId,
      targetId: contract.freelancerId,
      rating: input.rating,
      comment: input.comment ?? null,
    },
  });

  return review;
}

/** Get review for a contract (if exists). */
export async function getReviewForContract(contractId: string) {
  const review = await prisma.review.findFirst({
    where: { contractId },
  });

  return review;
}
