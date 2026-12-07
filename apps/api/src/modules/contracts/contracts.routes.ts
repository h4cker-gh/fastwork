// Made by Hexo
import { Router } from "express";
import {
  CONTRACT_TRANSITIONS,
  contractStatusLabels,
  disputeResolutionSchema,
  reviewSchema,
} from "@fastwork/shared";
import {
  getContractsForUser,
  getContractById,
  updateContractStatus,
  submitDelivery,
  approveDelivery,
  requestRevision,
  cancelContract,
  openDispute,
  writeReview,
  getReviewsForContract,
} from "./contracts.service";
import { resolveDispute } from "../wallet/wallet.service";
import { AppError } from "../../lib/errors";
import { requireAuth } from "../../middleware/auth";

export const contractsRouter = Router();

contractsRouter.get("/", requireAuth, async (request, response) => {
  const { role } = request.query;
  const contracts = await getContractsForUser(request.userId!, role as string | undefined);
  response.json({ contracts });
});

contractsRouter.get("/:id", requireAuth, async (request, response) => {
  const contract = await getContractById(request.params.id as string, request.userId!);

  if (!contract) {
    throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  }

  response.json({ contract });
});

contractsRouter.get("/:id/status-labels", (_request, response) => {
  response.json({ labels: contractStatusLabels });
});

contractsRouter.get("/:id/transitions", (_request, response) => {
  response.json({ transitions: CONTRACT_TRANSITIONS });
});

contractsRouter.patch("/:id/status", requireAuth, async (request, response) => {
  const { status } = request.body as { status?: string };

  if (!status) {
    throw new AppError(400, "VALIDATION_ERROR", "O campo 'status' é obrigatório.");
  }

  const updated = await updateContractStatus(
    request.userId!,
    request.params.id as string,
    status,
  );

  response.json({ contract: updated });
});

contractsRouter.post("/:id/deliver", requireAuth, async (request, response) => {
  const contract = await submitDelivery(request.params.id as string, request.userId!);
  response.json({ contract });
});

contractsRouter.post("/:id/approve", requireAuth, async (request, response) => {
  const contract = await approveDelivery(request.params.id as string, request.userId!);
  response.json({ contract });
});

contractsRouter.post("/:id/revision", requireAuth, async (request, response) => {
  const contract = await requestRevision(request.params.id as string, request.userId!);
  response.json({ contract });
});

contractsRouter.post("/:id/cancel", requireAuth, async (request, response) => {
  const contract = await cancelContract(request.params.id as string, request.userId!);
  response.json({ contract });
});

contractsRouter.post("/:id/dispute", requireAuth, async (request, response) => {
  const contract = await openDispute(request.params.id as string, request.userId!);
  response.json({ contract });
});

contractsRouter.post("/:id/resolve", requireAuth, async (request, response) => {
  const input = disputeResolutionSchema.parse(request.body);
  const result = await resolveDispute(
    request.params.id as string,
    request.userId!,
    input.resolution,
  );

  response.json(result);
});

contractsRouter.post("/:id/review", requireAuth, async (request, response) => {
  const input = reviewSchema.parse(request.body);
  const review = await writeReview(request.userId!, request.params.id as string, input);
  response.status(201).json({ review });
});

contractsRouter.get("/:id/review", requireAuth, async (request, response) => {
  const reviews = await getReviewsForContract(
    request.params.id as string,
    request.userId!,
  );
  response.json({ reviews });
});
