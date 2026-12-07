// Made by Hexo
import { prisma } from "../../db/prisma";
import {
  MAX_MONEY_CENTS,
  type DepositInput,
  type ReleaseInput,
  type TransactionItem,
  type WalletBalance,
} from "@fastwork/shared";
import { AppError } from "../../lib/errors";
import { createNotification } from "../notifications/notifications.service";

/** Returns the user's wallet balance (creates wallet if missing). */
export async function getBalance(userId: string): Promise<WalletBalance> {
  const wallet = await prisma.wallet.upsert({
    where: { userId },
    create: { userId, balanceCents: 0 },
    update: {},
    select: { balanceCents: true },
  });

  const transactions = await prisma.transaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      type: true,
      amountCents: true,
      description: true,
      createdAt: true,
    },
  });

  return {
    balanceCents: wallet.balanceCents,
    transactions: transactions.map(toTransactionItem),
  };
}

/** Returns transactions for the user. */
export async function getTransactions(userId: string, limit = 50): Promise<TransactionItem[]> {
  const transactions = await prisma.transaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      type: true,
      amountCents: true,
      description: true,
      createdAt: true,
    },
  });

  return transactions.map(toTransactionItem);
}

/** Deposits money into the user's wallet, guarding the 32-bit balance limit. */
export async function deposit(userId: string, input: DepositInput) {
  const { amountCents } = input;

  return prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.upsert({
      where: { userId },
      create: { userId, balanceCents: 0 },
      update: {},
      select: { balanceCents: true },
    });

    if (wallet.balanceCents + amountCents > MAX_MONEY_CENTS) {
      throw new AppError(
        400,
        "LIMIT_EXCEEDED",
        "O depósito ultrapassa o saldo máximo permitido para a carteira.",
      );
    }

    // Conditional update keeps the balance below the limit even under concurrency.
    const credited = await tx.wallet.updateMany({
      where: { userId, balanceCents: { lte: MAX_MONEY_CENTS - amountCents } },
      data: { balanceCents: { increment: amountCents } },
    });

    if (credited.count === 0) {
      throw new AppError(
        400,
        "LIMIT_EXCEEDED",
        "O depósito ultrapassa o saldo máximo permitido para a carteira.",
      );
    }

    await tx.transaction.create({
      data: {
        userId,
        type: "DEPOSIT",
        amountCents,
        description: "Depósito na carteira",
      },
    });

    return { balanceCents: wallet.balanceCents + amountCents };
  });
}

/**
 * Credits the freelancer and completes the contract. The money was already held
 * in escrow when the client funded the contract, so the client is not charged again.
 */
async function applyRelease(
  contractId: string,
  releaseAmount: number,
  allowedStatuses: readonly string[],
) {
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({
      where: { id: contractId },
      select: {
        freelancerId: true,
        amountCents: true,
        projectId: true,
        status: true,
        project: { select: { title: true } },
      },
    });

    if (!contract) {
      throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    }

    // Re-check inside the transaction so two concurrent approvals cannot pay twice.
    if (!allowedStatuses.includes(contract.status)) {
      throw new AppError(409, "CONFLICT", "Este contrato não está mais aguardando pagamento.");
    }

    if (releaseAmount > contract.amountCents) {
      throw new AppError(
        400,
        "INVALID_INPUT",
        "O valor de liberação não pode exceder o valor do contrato.",
      );
    }

    const freelancerWallet = await tx.wallet.upsert({
      where: { userId: contract.freelancerId },
      create: { userId: contract.freelancerId, balanceCents: 0 },
      update: {},
      select: { balanceCents: true },
    });

    if (freelancerWallet.balanceCents + releaseAmount > MAX_MONEY_CENTS) {
      throw new AppError(
        400,
        "LIMIT_EXCEEDED",
        "A liberação ultrapassa o saldo máximo permitido para a carteira do freelancer.",
      );
    }

    const credited = await tx.wallet.updateMany({
      where: {
        userId: contract.freelancerId,
        balanceCents: { lte: MAX_MONEY_CENTS - releaseAmount },
      },
      data: { balanceCents: { increment: releaseAmount } },
    });

    if (credited.count === 0) {
      throw new AppError(
        400,
        "LIMIT_EXCEEDED",
        "A liberação ultrapassa o saldo máximo permitido para a carteira do freelancer.",
      );
    }

    await tx.transaction.create({
      data: {
        userId: contract.freelancerId,
        contractId,
        type: "RELEASE",
        amountCents: releaseAmount,
        description: `Pagamento liberado — ${contract.project.title}`,
      },
    });

    await tx.contract.update({
      where: { id: contractId },
      data: { status: "COMPLETED", approvedAt: new Date(), autoApproveAt: null },
    });

    await tx.project.update({
      where: { id: contract.projectId },
      data: { status: "COMPLETED" },
    });

    await createNotification(tx, {
      userId: contract.freelancerId,
      type: "PAYMENT_RELEASED",
      message: `O pagamento de "${contract.project.title}" foi liberado para você.`,
    });

    return { releasedCents: releaseAmount };
  });
}

/** Releases escrowed funds to the freelancer (client only). */
export async function release(contractId: string, clientId: string, input?: ReleaseInput) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: {
      clientId: true,
      amountCents: true,
      status: true,
    },
  });

  if (!contract) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  if (contract.clientId !== clientId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o cliente pode liberar o pagamento.");
  }

  if (contract.status !== "DELIVERED" && contract.status !== "REVISION") {
    throw new AppError(409, "CONFLICT", "Apenas contratos entregues podem ter pagamento liberado.");
  }

  const releaseAmount = input?.amountCents ?? contract.amountCents;

  return applyRelease(contractId, releaseAmount, ["DELIVERED", "REVISION"]);
}

/** Returns escrowed funds to the client (funded contract only). */
async function applyRefund(contractId: string, allowedStatuses: readonly string[]) {
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({
      where: { id: contractId },
      select: {
        clientId: true,
        amountCents: true,
        projectId: true,
        status: true,
        project: { select: { title: true } },
      },
    });

    if (!contract) {
      throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    }

    // Re-check inside the transaction so two concurrent refunds cannot pay twice.
    if (!allowedStatuses.includes(contract.status)) {
      throw new AppError(409, "CONFLICT", "Este contrato não está mais disponível para reembolso.");
    }

    const wallet = await tx.wallet.upsert({
      where: { userId: contract.clientId },
      create: { userId: contract.clientId, balanceCents: 0 },
      update: {},
      select: { balanceCents: true },
    });

    if (wallet.balanceCents + contract.amountCents > MAX_MONEY_CENTS) {
      throw new AppError(
        400,
        "LIMIT_EXCEEDED",
        "O reembolso ultrapassa o saldo máximo permitido para a carteira.",
      );
    }

    const credited = await tx.wallet.updateMany({
      where: {
        userId: contract.clientId,
        balanceCents: { lte: MAX_MONEY_CENTS - contract.amountCents },
      },
      data: { balanceCents: { increment: contract.amountCents } },
    });

    if (credited.count === 0) {
      throw new AppError(
        400,
        "LIMIT_EXCEEDED",
        "O reembolso ultrapassa o saldo máximo permitido para a carteira.",
      );
    }

    await tx.transaction.create({
      data: {
        userId: contract.clientId,
        contractId,
        type: "REFUND",
        amountCents: contract.amountCents,
        description: `Reembolso — ${contract.project.title}`,
      },
    });

    await tx.contract.update({
      where: { id: contractId },
      data: { status: "CANCELLED", autoApproveAt: null },
    });

    await tx.project.update({
      where: { id: contract.projectId },
      data: { status: "CANCELLED" },
    });

    return {
      refundedCents: contract.amountCents,
      balanceCents: wallet.balanceCents + contract.amountCents,
    };
  });
}

/** Refunds a funded contract back to the client (client only). */
export async function refund(contractId: string, clientId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { clientId: true, status: true },
  });

  if (!contract) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  if (contract.clientId !== clientId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o cliente pode solicitar reembolso.");
  }

  if (contract.status !== "FUNDED") {
    throw new AppError(
      409,
      "CONFLICT",
      "Apenas contratos com o financeiro bloqueado podem ser reembolsados.",
    );
  }

  return applyRefund(contractId, ["FUNDED"]);
}

/**
 * Admin-only dispute resolution. Either releases the money to the freelancer
 * or refunds the client. This is the human/AI mediation step of the flow.
 */
export async function resolveDispute(
  contractId: string,
  adminId: string,
  resolution: "RELEASE" | "REFUND",
) {
  const admin = await prisma.user.findUnique({
    where: { id: adminId },
    select: { role: true },
  });

  if (!admin || admin.role !== "ADMIN") {
    throw new AppError(403, "FORBIDDEN", "Apenas administradores podem resolver disputas.");
  }

  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: {
      status: true,
      amountCents: true,
      clientId: true,
      project: { select: { title: true } },
    },
  });

  if (!contract) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  if (contract.status !== "DISPUTED") {
    throw new AppError(409, "CONFLICT", "Apenas contratos em disputa podem ser resolvidos.");
  }

  if (resolution === "RELEASE") {
    return applyRelease(contractId, contract.amountCents, ["DISPUTED"]);
  }

  const result = await applyRefund(contractId, ["DISPUTED"]);

  await prisma.$transaction(async (tx) => {
    await createNotification(tx, {
      userId: contract.clientId,
      type: "CONTRACT_STATUS",
      message: `A disputa de "${contract.project.title}" foi resolvida com reembolso.`,
    });
  });

  return result;
}

function toTransactionItem(t: any): TransactionItem {
  return {
    id: t.id,
    type: t.type,
    amountCents: t.amountCents,
    description: t.description,
    createdAt: t.createdAt.toISOString(),
  };
}
