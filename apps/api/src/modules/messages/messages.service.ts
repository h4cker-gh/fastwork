// Made by Hexo
import { prisma } from "../../db/prisma";
import type { SendMessageInput, MessageItem, ContractThread, InboxItem } from "@fastwork/shared";
import { AppError } from "../../lib/errors";
import { createNotification } from "../notifications/notifications.service";

const messageItemSelect = {
  id: true,
  body: true,
  createdAt: true,
  sender: {
    select: {
      id: true,
      name: true,
      avatarUrl: true,
    },
  },
};

function toMessageItem(msg: any): MessageItem {
  return {
    id: msg.id,
    body: msg.body,
    createdAt: msg.createdAt.toISOString(),
    sender: {
      id: msg.sender.id,
      name: msg.sender.name,
      avatarUrl: msg.sender.avatarUrl,
    },
  };
}

/** Sends a message within a contract thread. */
export async function sendMessage(
  userId: string,
  contractId: string,
  input: SendMessageInput,
) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: {
      clientId: true,
      freelancerId: true,
      status: true,
      project: { select: { title: true } },
    },
  });

  if (!contract) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  if (contract.clientId !== userId && contract.freelancerId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Acesso negado.");
  }

  const msg = await prisma.$transaction(async (tx) => {
    const created = await tx.message.create({
      data: {
        contractId,
        senderId: userId,
        body: input.body.trim(),
      },
      select: messageItemSelect,
    });

    const recipientId =
      userId === contract.clientId ? contract.freelancerId : contract.clientId;

    await createNotification(tx, {
      userId: recipientId,
      type: "MESSAGE_RECEIVED",
      message: `${created.sender.name} enviou uma mensagem sobre "${contract.project.title}".`,
    });

    return created;
  });

  return toMessageItem(msg);
}

/** Returns messages for a contract thread. */
export async function getContractThread(contractId: string, userId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { clientId: true, freelancerId: true, project: { select: { title: true } } },
  });

  if (!contract) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  if (contract.clientId !== userId && contract.freelancerId !== userId) {
    throw new AppError(403, "FORBIDDEN", "Acesso negado.");
  }

  const messages = await prisma.message.findMany({
    where: { contractId },
    select: messageItemSelect,
    orderBy: { createdAt: "asc" },
  });

  return {
    id: contractId,
    messages: messages.map(toMessageItem),
    projectTitle: contract.project.title,
  };
}

/** Returns the user's message inbox (last message per contract). */
export async function getInbox(userId: string) {
  const contracts = await prisma.contract.findMany({
    where: {
      OR: [{ clientId: userId }, { freelancerId: userId }],
    },
    select: {
      id: true,
      clientId: true,
      project: { select: { title: true } },
      status: true,
      client: { select: { id: true, name: true, avatarUrl: true } },
      freelancer: { select: { id: true, name: true, avatarUrl: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const inbox: InboxItem[] = [];

  for (const contract of contracts) {
    const lastMsg = await prisma.message.findFirst({
      where: { contractId: contract.id },
      select: {
        body: true,
        createdAt: true,
        sender: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const isClient = contract.clientId === userId;
    const partner = isClient ? contract.freelancer : contract.client;

    inbox.push({
      id: contract.id,
      projectTitle: contract.project.title,
      status: contract.status,
      lastMessage: lastMsg
        ? {
            body: lastMsg.body,
            createdAt: lastMsg.createdAt.toISOString(),
            senderName: lastMsg.sender.name,
          }
        : { body: "", createdAt: new Date().toISOString(), senderName: "" },
      partner: {
        id: partner.id,
        name: partner.name,
        avatarUrl: partner.avatarUrl,
      },
    });
  }

  return inbox;
}
