// Made by Hexo
import { Router } from "express";
import { z } from "zod";
import { MAX_LIST_LIMIT } from "@fastwork/shared";
import {
  createReport,
  listReports,
  resolveReport,
  type ReportType,
} from "./reports.service";
import { prisma } from "../../db/prisma";
import { AppError } from "../../lib/errors";
import { requireAuth } from "../../middleware/auth";

export const reportsRouter = Router();

const MAX_REPORT_OFFSET = 1_000_000;

const createReportSchema = z.object({
  type: z.enum(["project", "contract", "proposal", "profile"]),
  id: z.string().trim().min(1, "Informe o item que está sendo denunciado."),
  reason: z.enum(["SPAM", "INAPPROPRIATE", "FRAUD", "COPYRIGHT", "OTHER"]),
  description: z
    .string()
    .trim()
    .max(2000, "A descrição deve ter no máximo 2000 caracteres.")
    .optional(),
});

// Create a report
reportsRouter.post("/", requireAuth, async (request, response) => {
  const input = createReportSchema.parse(request.body);

  const report = await createReport(request.userId!, input);
  response.status(201).json({ report });
});

// List reports (admin only - paginated)
reportsRouter.get("/", requireAuth, async (request, response) => {
  // Check if user is admin
  const user = await prisma.user.findUnique({
    where: { id: request.userId! },
    select: { role: true },
  });

  if (!user || user.role !== "ADMIN") {
    throw new AppError(403, "FORBIDDEN", "Acesso restrito a administradores.");
  }

  const requestedLimit = Number.parseInt(request.query.limit as string, 10);
  const requestedOffset = Number.parseInt(request.query.offset as string, 10);
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), MAX_LIST_LIMIT)
    : 20;
  const offset = Number.isFinite(requestedOffset)
    ? Math.min(Math.max(requestedOffset, 0), MAX_REPORT_OFFSET)
    : 0;
  const reportTypes: readonly ReportType[] = ["project", "contract", "proposal", "profile"];
  const rawType = request.query.type;
  const filterType =
    typeof rawType === "string" && reportTypes.includes(rawType as ReportType)
      ? (rawType as ReportType)
      : undefined;
  const filterResolved = request.query.resolved === "true";

  const { reports, total } = await listReports(filterType, filterResolved, limit, offset);
  response.json({ reports, total, limit, offset });
});

// Resolve a report (admin only)
reportsRouter.post("/:id/resolve", requireAuth, async (request, response) => {
  // Check if user is admin
  const user = await prisma.user.findUnique({
    where: { id: request.userId! },
    select: { role: true },
  });

  if (!user || user.role !== "ADMIN") {
    throw new AppError(403, "FORBIDDEN", "Acesso restrito a administradores.");
  }

  const report = await resolveReport(request.params.id as string, request.userId!);
  response.json({ report });
});
