// Made by Hexo
import { prisma } from "../../db/prisma";
import type { ContractListItem, ContractDetail } from "@fastwork/shared";
import { AppError } from "../../lib/errors";
import {
  CONTRACT_TRANSITIONS,
  contractStatusLabels,
  type ReviewInput,
} from "@fastwork/shared";
import { splitSkills } from "../../lib/skills";
import { refund, release } from "../wallet/wallet.service";
import { createNotification } from "../notifications/notifications.service";

/** Days the client has to review a delivery before the payment is released automatically. */
const AUTO_APPROVE_DAYS = 7;

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Returns the other participant of a contract. */
function counterpartId(
  contract: { clientId: string; freelancerId: string },
  userId: string,
): string {
  return userId === contract.clientId ? contract.freelancerId : contract.clientId;
}

type TransitionActor = "client" | "freelancer" | "either";

/**
 * Which participant is allowed to perform each status transition.
 * Prevents a freelancer from, for example, cancelling a funded contract.
 */
const TRANSITION_ACTORS: Record<string, TransitionActor> = {
  "PENDING_ACCEPTANCE->AWAITING_DEPOSIT": "freelancer",
  "PENDING_ACCEPTANCE->CANCELLED": "either",
  "AWAITING_DEPOSIT->FUNDED": "client",
  "AWAITING_DEPOSIT->CANCELLED": "client",
  "FUNDED->IN_PROGRESS": "freelancer",
  "FUNDED->CANCELLED": "client",
  "IN_PROGRESS->DELIVERED": "freelancer",
  "IN_PROGRESS->DISPUTED": "either",
  "DELIVERED->COMPLETED": "client",
  "DELIVERED->REVISION": "client",
  "DELIVERED->DISPUTED": "either",
  "REVISION->IN_PROGRESS": "freelancer",
  "REVISION->COMPLETED": "client",
  "REVISION->DISPUTED": "either",
};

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
  autoApproveAt: true,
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
    autoApproveAt: contract.autoApproveAt?.toISOString() ?? null,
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

  if (roleFilter === "disputes") {
    // Mediation queue: only administrators can list every disputed contract.
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user || user.role !== "ADMIN") {
      throw new AppError(403, "FORBIDDEN", "Acesso restrito a administradores.");
    }

    where.status = "DISPUTED";
  } else if (roleFilter === "client") {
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
    // Administrators can open a contract to mediate a dispute.
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user || user.role !== "ADMIN") {
      throw new AppError(403, "FORBIDDEN", "Acesso negado.");
    }
  }

  return toDetail(contract);
}

/**
 * Updates a contract status with state machine validation.
 * Completion and cancellation of funded contracts move money atomically.
 */
export async function updateContractStatus(
  userId: string,
  contractId: string,
  newStatus: string,
): Promise<ContractDetail> {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: {
      clientId: true,
      freelancerId: true,
      status: true,
      revisionsUsed: true,
      proposalId: true,
      projectId: true,
      amountCents: true,
      project: { select: { title: true } },
    },
  });

  if (!contract) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  if (contract.clientId !== userId && contract.freelancerId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Acesso negado.");
  }

  const currentStatus = contract.status as keyof typeof CONTRACT_TRANSITIONS;
  const allowed = CONTRACT_TRANSITIONS[currentStatus] ?? [];

  const currentLabel = contractStatusLabels[currentStatus] ?? contract.status;
  const nextLabel =
    contractStatusLabels[newStatus as keyof typeof contractStatusLabels] ?? newStatus;

  if (!allowed.includes(newStatus as any)) {
    throw new AppError(
      409,
      "INVALID_TRANSITION",
      `Não é possível mudar o contrato de ${currentLabel} para ${nextLabel}.`,
    );
  }

  const requiredActor = TRANSITION_ACTORS[`${contract.status}->${newStatus}`];

  if (requiredActor === "client" && contract.clientId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o cliente pode realizar esta ação.");
  }

  if (requiredActor === "freelancer" && contract.freelancerId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o freelancer pode realizar esta ação.");
  }

  // Completion releases the escrowed money to the freelancer and closes the project.
  if (newStatus === "COMPLETED") {
    await release(contractId, userId);
    return (await getContractById(contractId, userId))!;
  }

  // Cancelling a funded contract returns the escrowed money to the client.
  if (newStatus === "CANCELLED" && contract.status === "FUNDED") {
    await refund(contractId, userId);

    await prisma.$transaction(async (tx) => {
      await createNotification(tx, {
        userId: contract.freelancerId,
        type: "CONTRACT_STATUS",
        message: `O contrato "${contract.project.title}" foi cancelado.`,
      });
    });

    return (await getContractById(contractId, userId))!;
  }

  // Funding holds the money in escrow so it cannot be spent twice.
  if (newStatus === "FUNDED") {
    const funded = await prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({
        where: { userId: contract.clientId },
        select: { balanceCents: true },
      });

      if (!wallet || wallet.balanceCents < contract.amountCents) {
        throw new AppError(
          400,
          "INSUFFICIENT_FUNDS",
          "Saldo insuficiente para bloquear o pagamento. Deposite na sua carteira primeiro.",
        );
      }

      // Conditional on the current status so two concurrent requests cannot
      // move the contract and charge the wallet twice.
      const moved = await tx.contract.updateMany({
        where: { id: contractId, status: contract.status },
        data: { status: "FUNDED" },
      });

      if (moved.count === 0) {
        throw new AppError(409, "CONFLICT", "O status do contrato já foi alterado.");
      }

      const debited = await tx.wallet.updateMany({
        where: {
          userId: contract.clientId,
          balanceCents: { gte: contract.amountCents },
        },
        data: { balanceCents: { decrement: contract.amountCents } },
      });

      if (debited.count === 0) {
        throw new AppError(
          400,
          "INSUFFICIENT_FUNDS",
          "Saldo insuficiente para bloquear o pagamento. Deposite na sua carteira primeiro.",
        );
      }

      await tx.transaction.create({
        data: {
          userId: contract.clientId,
          contractId,
          type: "ESCROW",
          amountCents: contract.amountCents,
          description: `Valor bloqueado — ${contract.project.title}`,
        },
      });

      await createNotification(tx, {
        userId: contract.freelancerId,
        type: "CONTRACT_STATUS",
        message: `O contrato "${contract.project.title}" passou para ${nextLabel}.`,
      });

      return tx.contract.findUnique({
        where: { id: contractId },
        select: contractDetailSelect,
      });
    });

    if (!funded) {
      throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    }

    return toDetail(funded);
  }

  const now = new Date();
  const data: any = { status: newStatus };

  if (newStatus === "DELIVERED") {
    data.deliveredAt = now;
    data.autoApproveAt = addDays(now, AUTO_APPROVE_DAYS);
  }

  if (newStatus === "REVISION") {
    data.autoApproveAt = null;
  }

  const updated = await prisma.$transaction(async (tx) => {
    // Conditional on the current status so two concurrent transitions cannot
    // both succeed (for example, delivering twice).
    const moved = await tx.contract.updateMany({
      where: { id: contractId, status: contract.status },
      data,
    });

    if (moved.count === 0) {
      throw new AppError(409, "CONFLICT", "O status do contrato já foi alterado.");
    }

    const result = await tx.contract.findUnique({
      where: { id: contractId },
      select: contractDetailSelect,
    });

    // Once the freelancer accepts, the other proposals for this project are declined.
    if (contract.status === "PENDING_ACCEPTANCE" && newStatus === "AWAITING_DEPOSIT") {
      await tx.proposal.updateMany({
        where: {
          projectId: contract.projectId,
          id: { not: contract.proposalId },
          status: "PENDING",
        },
        data: { status: "REJECTED" },
      });
    }

    // Reopen the project when a contract is cancelled before any money is held.
    if (
      (contract.status === "PENDING_ACCEPTANCE" ||
        contract.status === "AWAITING_DEPOSIT") &&
      newStatus === "CANCELLED"
    ) {
      const declinedByFreelancer = userId === contract.freelancerId;

      await tx.proposal.update({
        where: { id: contract.proposalId },
        data: { status: declinedByFreelancer ? "REJECTED" : "PENDING" },
      });

      await tx.project.update({
        where: { id: contract.projectId },
        data: { status: "OPEN" },
      });
    }

    if (!result) {
      throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    }

    await createNotification(tx, {
      userId: counterpartId(contract, userId),
      type: "CONTRACT_STATUS",
      message: `O contrato "${contract.project.title}" passou para ${nextLabel}.`,
    });

    return result;
  });

  return toDetail(updated);
}

/** Freelancer submits delivery for a contract. */
export async function submitDelivery(contractId: string, freelancerId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: {
      freelancerId: true,
      clientId: true,
      status: true,
      project: { select: { title: true } },
    },
  });

  if (!contract || contract.freelancerId !== freelancerId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o freelancer pode entregar.");
  }

  if (contract.status !== "IN_PROGRESS") {
    throw new AppError(409, "CONFLICT", "Apenas contratos em andamento podem ser entregues.");
  }

  const now = new Date();

  const updated = await prisma.$transaction(async (tx) => {
    const moved = await tx.contract.updateMany({
      where: { id: contractId, status: "IN_PROGRESS" },
      data: {
        status: "DELIVERED",
        deliveredAt: now,
        autoApproveAt: addDays(now, AUTO_APPROVE_DAYS),
      },
    });

    if (moved.count === 0) {
      throw new AppError(409, "CONFLICT", "O status do contrato já foi alterado.");
    }

    await createNotification(tx, {
      userId: contract.clientId,
      type: "DELIVERY_SUBMITTED",
      message: `O freelancer enviou a entrega de "${contract.project.title}".`,
    });

    return tx.contract.findUnique({
      where: { id: contractId },
      select: contractDetailSelect,
    });
  });

  if (!updated) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  return toDetail(updated);
}

/** Client approves delivery, releasing the escrowed payment. */
export async function approveDelivery(contractId: string, clientId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { clientId: true, status: true },
  });

  if (!contract || contract.clientId !== clientId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o cliente pode aprovar a entrega.");
  }

  if (contract.status !== "DELIVERED" && contract.status !== "REVISION") {
    throw new AppError(409, "CONFLICT", "Apenas entregas pendentes podem ser aprovadas.");
  }

  await release(contractId, clientId);

  return (await getContractById(contractId, clientId))!;
}

/** Client requests revision. */
export async function requestRevision(contractId: string, clientId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: {
      clientId: true,
      freelancerId: true,
      status: true,
      project: { select: { title: true } },
    },
  });

  if (!contract || contract.clientId !== clientId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o cliente pode solicitar revisão.");
  }

  if (contract.status !== "DELIVERED") {
    throw new AppError(409, "CONFLICT", "Apenas entregas pendentes podem solicitar revisão.");
  }

  const updated = await prisma.$transaction(async (tx) => {
    const moved = await tx.contract.updateMany({
      where: { id: contractId, status: "DELIVERED" },
      data: { status: "REVISION", autoApproveAt: null },
    });

    if (moved.count === 0) {
      throw new AppError(409, "CONFLICT", "Este contrato não está mais aguardando revisão.");
    }

    await createNotification(tx, {
      userId: contract.freelancerId,
      type: "CONTRACT_STATUS",
      message: `O cliente solicitou revisão em "${contract.project.title}".`,
    });

    return tx.contract.findUnique({
      where: { id: contractId },
      select: contractDetailSelect,
    });
  });

  if (!updated) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  return toDetail(updated);
}

/** Cancels a contract that has not started yet (client or freelancer when pending). */
export async function cancelContract(contractId: string, userId: string) {
  return updateContractStatus(userId, contractId, "CANCELLED");
}

/** Opens a dispute so the platform can mediate. */
export async function openDispute(contractId: string, userId: string) {
  return updateContractStatus(userId, contractId, "DISPUTED");
}

/**
 * Write or update a review for a completed contract.
 * Both the client and the freelancer can review their counterpart.
 */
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
    },
  });

  if (!contract || contract.status !== "COMPLETED") {
    throw new AppError(409, "CONFLICT", "Apenas contratos concluídos podem receber avaliações.");
  }

  let targetId: string;

  if (userId === contract.clientId) {
    targetId = contract.freelancerId;
  } else if (userId === contract.freelancerId) {
    targetId = contract.clientId;
  } else {
    throw new AppError(403, "FORBIDDEN", "Apenas as partes do contrato podem avaliar.");
  }

  const existing = await prisma.review.findFirst({
    where: { contractId, authorId: userId },
  });

  if (existing) {
    throw new AppError(409, "CONFLICT", "Você já avaliou este contrato.");
  }

  return prisma.$transaction(async (tx) => {
    const review = await tx.review.create({
      data: {
        contractId,
        authorId: userId,
        targetId,
        rating: input.rating,
        comment: input.comment ?? null,
      },
    });

    await createNotification(tx, {
      userId: targetId,
      type: "REVIEW_RECEIVED",
      message: `Você recebeu uma avaliação de ${input.rating} estrela${input.rating === 1 ? "" : "s"}.`,
    });

    return review;
  });
}

/** Get every review written for a contract (only the participants can read them). */
export async function getReviewsForContract(contractId: string, userId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { clientId: true, freelancerId: true },
  });

  if (!contract) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  if (contract.clientId !== userId && contract.freelancerId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Acesso negado.");
  }

  const reviews = await prisma.review.findMany({
    where: { contractId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      contractId: true,
      authorId: true,
      targetId: true,
      rating: true,
      comment: true,
      createdAt: true,
    },
  });

  return reviews.map((review) => ({
    ...review,
    createdAt: review.createdAt.toISOString(),
  }));
}

/**
 * Approves overdue deliveries automatically (semi-automatic completion).
 * If the release cannot happen, the contract is sent to dispute for human review.
 */
export async function finalizeOverdueContracts() {
  const overdue = await prisma.contract.findMany({
    where: {
      status: "DELIVERED",
      autoApproveAt: { lte: new Date() },
    },
    select: { id: true, clientId: true },
  });

  for (const contract of overdue) {
    try {
      await release(contract.id, contract.clientId);
    } catch (error) {
      console.error(`Falha ao finalizar automaticamente o contrato ${contract.id}`, error);

      await prisma.contract
        .update({
          where: { id: contract.id },
          data: { status: "DISPUTED", autoApproveAt: null },
        })
        .catch(() => undefined);
    }
  }
}
