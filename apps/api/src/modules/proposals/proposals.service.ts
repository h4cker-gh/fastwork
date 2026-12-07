// Made by Hexo
import { prisma } from "../../db/prisma";
import type { CreateProposalInput, ProposalListItem, ProposalDetail } from "@fastwork/shared";
import { AppError } from "../../lib/errors";
import { splitSkills } from "../../lib/skills";
import { createNotification } from "../notifications/notifications.service";

const proposalListItemSelect = {
  id: true,
  message: true,
  priceCents: true,
  estimatedDays: true,
  status: true,
  createdAt: true,
  freelancer: {
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      skills: true,
    },
  },
};

function toListItem(proposal: any): ProposalListItem {
  return {
    id: proposal.id,
    message: proposal.message,
    priceCents: proposal.priceCents,
    estimatedDays: proposal.estimatedDays,
    status: proposal.status,
    createdAt: proposal.createdAt.toISOString(),
    freelancer: {
      id: proposal.freelancer.id,
      name: proposal.freelancer.name,
      avatarUrl: proposal.freelancer.avatarUrl,
      skills: splitSkills(proposal.freelancer.skills),
    },
  };
}

function toDetail(proposal: any): ProposalDetail {
  return {
    ...toListItem(proposal),
    project: {
      id: proposal.project.id,
      title: proposal.project.title,
      category: proposal.project.category,
      budgetCents: proposal.project.budgetCents,
      description: proposal.project.description,
    },
  };
}

/** Creates a proposal from a freelancer for an open project. */
export async function createProposal(
  freelancerId: string,
  projectId: string,
  input: CreateProposalInput,
): Promise<ProposalDetail> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { clientId: true, status: true, title: true },
  });

  if (!project) {
    throw new AppError(404, "NOT_FOUND", "Projeto não encontrado.");
  }

  if (project.status !== "OPEN") {
    throw new AppError(409, "CONFLICT", "Este projeto não está mais aceitando propostas.");
  }

  if (project.clientId === freelancerId) {
    throw new AppError(403, "FORBIDDEN", "Você não pode enviar proposta para o seu próprio projeto.");
  }

  const existing = await prisma.proposal.findFirst({
    where: { projectId, freelancerId },
  });

  if (existing) {
    throw new AppError(409, "CONFLICT", "Você já propôs para este projeto.");
  }

  const proposal = await prisma.$transaction(async (tx) => {
    const created = await tx.proposal.create({
      data: {
        projectId,
        freelancerId,
        message: input.message.trim(),
        priceCents: input.priceCents,
        estimatedDays: input.estimatedDays,
        status: "PENDING",
      },
      select: {
        ...proposalListItemSelect,
        project: {
          select: {
            id: true,
            title: true,
            category: true,
            budgetCents: true,
            description: true,
          },
        },
      },
    });

    await createNotification(tx, {
      userId: project.clientId,
      type: "PROPOSAL_RECEIVED",
      message: `${created.freelancer.name} enviou uma proposta para "${project.title}".`,
    });

    return created;
  });

  return toDetail(proposal);
}

/** Lists every proposal submitted by the given freelancer. */
export async function getMyProposals(freelancerId: string) {
  const proposals = await prisma.proposal.findMany({
    where: { freelancerId },
    select: proposalListItemSelect,
    orderBy: { createdAt: "desc" },
  });

  return proposals.map(toListItem);
}

/** Lists proposals for a project. */
export async function getProjectProposals(userId: string, projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { clientId: true, status: true },
  });

  if (!project) {
    throw new AppError(404, "NOT_FOUND", "Projeto não encontrado.");
  }

  const isClient = project.clientId === userId;
  const where: any = { projectId };

  // Clients see all proposals; freelancers see only their own
  if (!isClient) {
    where.freelancerId = userId;
  }

  const proposals = await prisma.proposal.findMany({
    where,
    select: proposalListItemSelect,
    orderBy: { createdAt: "asc" },
  });

  return proposals.map(toListItem);
}

/** Returns a single proposal detail. */
export async function getProposalById(proposalId: string, userId: string) {
  const proposal = await prisma.proposal.findUnique({
    where: { id: proposalId },
    select: {
      id: true,
      message: true,
      priceCents: true,
      estimatedDays: true,
      status: true,
      createdAt: true,
      projectId: true,
      freelancerId: true,
      freelancer: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          skills: true,
        },
      },
      project: {
        select: {
          id: true,
          title: true,
          category: true,
          budgetCents: true,
          description: true,
        },
      },
    },
  });

  if (!proposal) return null;

  // Verify the user has access (client or freelancer who submitted)
  const project = await prisma.project.findUnique({
    where: { id: proposal.projectId },
    select: { clientId: true },
  });

  if (!project || (project.clientId !== userId && proposal.freelancerId !== userId)) {
    throw new AppError(403, "FORBIDDEN", "Acesso negado.");
  }

  return toDetail(proposal);
}

/** Accepts a proposal (client only). Creates a contract and marks project IN_PROGRESS. */
export async function acceptProposal(proposalId: string, clientId: string) {
  const proposal = await prisma.proposal.findUnique({
    where: { id: proposalId },
    select: {
      projectId: true,
      freelancerId: true,
      priceCents: true,
      message: true,
      estimatedDays: true,
    },
  });

  if (!proposal) {
    throw new AppError(404, "NOT_FOUND", "Proposta não encontrada.");
  }

  const project = await prisma.project.findUnique({
    where: { id: proposal.projectId },
    select: { clientId: true, status: true, title: true },
  });

  if (!project || project.clientId !== clientId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o dono do projeto pode aceitar propostas.");
  }

  if (project.status !== "OPEN") {
    throw new AppError(409, "CONFLICT", "Projeto já está em andamento.");
  }

  // Start a transaction: create contract + update proposal + update project
  const result = await prisma.$transaction(async (tx) => {
    // A previously declined contract is removed so the project can be renegotiated.
    const existingContract = await tx.contract.findUnique({
      where: { projectId: proposal.projectId },
      select: { id: true, status: true },
    });

    if (existingContract) {
      if (existingContract.status !== "CANCELLED") {
        throw new AppError(409, "CONFLICT", "Este projeto já possui um contrato ativo.");
      }

      await tx.contract.delete({ where: { id: existingContract.id } });
    }

    const contract = await tx.contract.create({
      data: {
        projectId: proposal.projectId,
        clientId,
        freelancerId: proposal.freelancerId,
        proposalId: proposalId,
        amountCents: proposal.priceCents,
        status: "PENDING_ACCEPTANCE",
      },
    });

    await tx.proposal.update({
      where: { id: proposalId },
      data: { status: "ACCEPTED" },
    });

    await tx.project.update({
      where: { id: proposal.projectId },
      data: {
        status: "IN_PROGRESS",
      },
    });

    await createNotification(tx, {
      userId: proposal.freelancerId,
      type: "PROPOSAL_ACCEPTED",
      message: `Sua proposta para "${project.title}" foi aceita.`,
    });

    return contract;
  });

  return result;
}

/** Rejects a proposal (client only). */
export async function rejectProposal(proposalId: string, clientId: string) {
  const proposal = await prisma.proposal.findUnique({
    where: { id: proposalId },
    select: { projectId: true, freelancerId: true },
  });

  if (!proposal) {
    throw new AppError(404, "NOT_FOUND", "Proposta não encontrada.");
  }

  const project = await prisma.project.findUnique({
    where: { id: proposal.projectId },
    select: { clientId: true, title: true },
  });

  if (!project || project.clientId !== clientId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o dono do projeto pode rejeitar propostas.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.proposal.update({
      where: { id: proposalId },
      data: { status: "REJECTED" },
    });

    await createNotification(tx, {
      userId: proposal.freelancerId,
      type: "PROPOSAL_REJECTED",
      message: `Sua proposta para "${project.title}" foi recusada.`,
    });
  });
}

/** Deletes a proposal (freelancer only, before acceptance). */
export async function deleteProposal(proposalId: string, freelancerId: string) {
  const proposal = await prisma.proposal.findUnique({
    where: { id: proposalId },
    select: { freelancerId: true, status: true, projectId: true },
  });

  if (!proposal) {
    throw new AppError(404, "NOT_FOUND", "Proposta não encontrada.");
  }

  if (proposal.freelancerId !== freelancerId) {
    throw new AppError(403, "FORBIDDEN", "Apenas o freelancer que criou a proposta pode deletá-la.");
  }

  if (proposal.status !== "PENDING") {
    throw new AppError(409, "CONFLICT", "Só é possível deletar propostas pendentes.");
  }

  // Verifica se o projeto existe
  const project = await prisma.project.findUnique({
    where: { id: proposal.projectId },
    select: { id: true },
  });

  if (!project) {
    // Projeto foi removido, remove a proposta de qualquer forma
    await prisma.proposal.delete({
      where: { id: proposalId },
    });
    throw new AppError(404, "PROJECT_NOT_FOUND", "O projeto foi removido. A proposta foi automaticamente deletada.");
  }

  await prisma.proposal.delete({
    where: { id: proposalId },
  });
}
