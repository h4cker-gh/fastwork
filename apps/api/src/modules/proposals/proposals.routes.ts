// Made by Hexo
import { Router } from "express";
import { createProposalSchema } from "@fastwork/shared";
import {
  createProposal,
  getMyProposals,
  getProjectProposals,
  getProposalById,
  acceptProposal,
  rejectProposal,
  deleteProposal,
} from "./proposals.service";
import { AppError } from "../../lib/errors";
import { requireAuth } from "../../middleware/auth";

export const proposalsRouter = Router();

proposalsRouter.get("/mine", requireAuth, async (request, response) => {
  const proposals = await getMyProposals(request.userId!);
  response.json({ proposals });
});

proposalsRouter.get("/project/:projectId", requireAuth, async (request, response) => {
  const userId = request.userId!;
  const proposals = await getProjectProposals(userId, request.params.projectId as string);
  response.json({ proposals });
});

proposalsRouter.get("/:id", requireAuth, async (request, response) => {
  const proposal = await getProposalById(request.params.id as string, request.userId!);

  if (!proposal) {
    throw new AppError(404, "NOT_FOUND", "Proposta não encontrada.");
  }

  response.json({ proposal });
});

proposalsRouter.post("/project/:projectId", requireAuth, async (request, response) => {
  const input = createProposalSchema.parse(request.body);
  const proposal = await createProposal(request.userId!, request.params.projectId as string, input);
  response.status(201).json({ proposal });
});

proposalsRouter.post("/:id/accept", requireAuth, async (request, response) => {
  const contract = await acceptProposal(request.params.id as string, request.userId!);
  response.json({ contract });
});

proposalsRouter.post("/:id/reject", requireAuth, async (request, _response) => {
  await rejectProposal(request.params.id as string, request.userId!);
  _response.status(204).send();
});

proposalsRouter.delete("/:id", requireAuth, async (request, _response) => {
  await deleteProposal(request.params.id as string, request.userId!);
  _response.status(204).send();
});
