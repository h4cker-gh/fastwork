// Made by Hexo
import { prisma } from "../../db/prisma";
import { AppError } from "../../lib/errors";

export type ReportType = "project" | "contract" | "proposal" | "profile";
export type ReportReason = "SPAM" | "INAPPROPRIATE" | "FRAUD" | "COPYRIGHT" | "OTHER";

export interface ReportInput {
  type: ReportType;
  id: string;
  reason: ReportReason;
  description?: string;
}

/** Creates a report for a specific item. */
export async function createReport(userId: string, input: ReportInput) {
  // Validate that the reporter is not reporting their own content
  let isOwner = false;

  if (input.type === "project") {
    const project = await prisma.project.findUnique({
      where: { id: input.id },
      select: { clientId: true },
    });
    if (project && project.clientId === userId) {
      isOwner = true;
    }
  } else if (input.type === "contract") {
    const contract = await prisma.contract.findUnique({
      where: { id: input.id },
      select: { clientId: true, freelancerId: true },
    });
    if (contract && (contract.clientId === userId || contract.freelancerId === userId)) {
      isOwner = true;
    }
  } else if (input.type === "proposal") {
    const proposal = await prisma.proposal.findUnique({
      where: { id: input.id },
      select: { freelancerId: true },
    });
    if (proposal && proposal.freelancerId === userId) {
      isOwner = true;
    }
  }

  if (isOwner) {
    throw new AppError(403, "FORBIDDEN", "Não é possível denunciar seu próprio conteúdo.");
  }

  // Check if user already reported this item
  const existingReport = await prisma.report.findFirst({
    where: {
      type: input.type,
      itemId: input.id,
      reporterId: userId,
    },
  });

  if (existingReport) {
    throw new AppError(409, "CONFLICT", "Você já denunciou este conteúdo.");
  }

  const report = await prisma.report.create({
    data: {
      type: input.type,
      itemId: input.id,
      reason: input.reason,
      description: input.description?.trim() || null,
      reporterId: userId,
    },
    select: {
      id: true,
      type: true,
      itemId: true,
      reason: true,
      description: true,
      createdAt: true,
      reporter: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
        },
      },
    },
  });

  return report;
}

/** Lists reports for admins (filterable). */
export async function listReports(
  filterType?: ReportType,
  filterResolved?: boolean,
  limit = 20,
  offset = 0,
) {
  const where: any = {};
  if (filterType) {
    where.type = filterType;
  }
  if (filterResolved !== undefined) {
    where.resolvedAt = filterResolved ? { not: null } : null;
  }

  const reports = await prisma.report.findMany({
    where,
    include: {
      reporter: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
        },
      },
      resolved: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    skip: offset,
    take: limit,
  });

  const total = await prisma.report.count({ where });
  return { reports, total };
}

/** Resolves a report (admin only). */
export async function resolveReport(reportId: string, resolverId: string) {
  const report = await prisma.report.findUnique({
    where: { id: reportId },
  });

  if (!report) {
    throw new AppError(404, "NOT_FOUND", "Denúncia não encontrada.");
  }

  const resolved = await prisma.report.update({
    where: { id: reportId },
    data: {
      resolvedAt: new Date(),
      resolvedBy: resolverId,
    },
    select: {
      id: true,
      type: true,
      itemId: true,
      reason: true,
      description: true,
      createdAt: true,
      resolvedAt: true,
      reporter: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return resolved;
}
