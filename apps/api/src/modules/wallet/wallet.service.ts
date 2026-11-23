// Made by Hexo
import { prisma } from "../../db/prisma";
import type { DepositInput, ReleaseInput, TransactionItem, WalletBalance } from "@fastwork/shared";
import { AppError } from "../../lib/errors";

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

/** Deposits money into the user's wallet. */
export async function deposit(userId: string, input: DepositInput) {
  const { amountCents } = input;

  const wallet = await prisma.wallet.upsert({
    where: { userId },
    create: { userId, balanceCents: amountCents },
    update: { balanceCents: { increment: amountCents } },
    select: { balanceCents: true },
  });

  await prisma.transaction.create({
    data: {
      userId,
      type: "DEPOSIT",
      amountCents,
      description: "Depósito na carteira",
    },
  });

  return { balanceCents: wallet.balanceCents };
}

/** Releases funds from escrow to the freelancer (client only). */
export async function release(contractId: string, clientId: string, input?: ReleaseInput) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: {
      clientId: true,
      freelancerId: true,
      amountCents: true,
      status: true,
      project: { select: { title: true } },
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

  if (releaseAmount > contract.amountCents) {
    throw new AppError(400, "INVALID_INPUT", "O valor de liberação não pode exceder o valor do contrato.");
  }

  // Deduct from client's wallet (if still owed) and credit freelancer
  const clientWallet = await prisma.wallet.findUnique({ where: { userId: contract.clientId } });
  const freelancerWallet = await prisma.wallet.upsert({
    where: { userId: contract.freelancerId },
    create: { userId: contract.freelancerId, balanceCents: 0 },
    update: {},
  });

  // Client pays the remaining amount (deduct from their wallet)
  if (clientWallet && clientWallet.balanceCents >= releaseAmount) {
    await prisma.wallet.update({
      where: { userId: contract.clientId },
      data: { balanceCents: { decrement: releaseAmount } },
    });
  }

  // Credit freelancer
  await prisma.wallet.update({
    where: { userId: contract.freelancerId },
    data: { balanceCents: { increment: releaseAmount } },
  });

  // Record transactions
  await prisma.transaction.create({
    data: {
      userId: contract.freelancerId,
      contractId,
      type: "RELEASE",
      amountCents: releaseAmount,
      description: `Pagamento liberado — ${contract.project.title}`,
    },
  });

  await prisma.transaction.create({
    data: {
      userId: contract.clientId,
      contractId,
      type: "PAYMENT",
      amountCents: releaseAmount,
      description: `Pagamento liberado — ${contract.project.title}`,
    },
  });

  // Update contract status
  await prisma.contract.update({
    where: { id: contractId },
    data: { status: "COMPLETED", approvedAt: new Date() },
  });

  return { releasedCents: releaseAmount };
}

/** Refunds escrowed funds back to the client (cancellation). */
export async function refund(contractId: string, clientId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: {
      clientId: true,
      amountCents: true,
      status: true,
      project: { select: { title: true } },
    },
  });

  if (!contract) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  if (contract.clientId !== clientId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o cliente pode solicitar reembolso.");
  }

  if (contract.status !== "AWAITING_DEPOSIT" && contract.status !== "FUNDED") {
    throw new AppError(409, "CONFLICT", "Apenas contratos aguardando depósito ou com financeiro bloqueado podem ser reembolsados.");
  }

  // Credit client
  const wallet = await prisma.wallet.upsert({
    where: { userId: contract.clientId },
    create: { userId: contract.clientId, balanceCents: contract.amountCents },
    update: { balanceCents: { increment: contract.amountCents } },
    select: { balanceCents: true },
  });

  await prisma.transaction.create({
    data: {
      userId: contract.clientId,
      contractId,
      type: "REFUND",
      amountCents: contract.amountCents,
      description: `Reembolso — ${contract.project.title}`,
    },
  });

  await prisma.contract.update({
    where: { id: contractId },
    data: { status: "CANCELLED" },
  });

  return { refundedCents: contract.amountCents, balanceCents: wallet.balanceCents };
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
