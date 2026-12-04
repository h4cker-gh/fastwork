// Made by Hexo
import { Router } from "express";
import { createReport, listReports, resolveReport } from "./reports.service";
import { prisma } from "../../db/prisma";
import { AppError } from "../../lib/errors";
import { requireAuth } from "../../middleware/auth";

export const reportsRouter = Router();

// Create a report
reportsRouter.post("/", requireAuth, async (request, response) => {
  const input = {
    type: request.body.type,
    id: request.body.id,
    reason: request.body.reason,
    description: request.body.description,
  };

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

  const limit = parseInt(request.query.limit as string) || 20;
  const offset = parseInt(request.query.offset as string) || 0;
  const filterType = request.query.type as string | undefined;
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

  const report = await resolveReport(request.params.id, request.userId!);
  response.json({ report });
});
