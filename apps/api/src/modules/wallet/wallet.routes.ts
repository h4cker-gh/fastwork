// Made by Hexo
import { Router } from "express";
import {
  MAX_LIST_LIMIT,
  depositSchema,
  releaseSchema,
  type DepositInput,
  type ReleaseInput,
} from "@fastwork/shared";
import { getBalance, getTransactions, deposit, release, refund } from "./wallet.service";
import { requireAuth } from "../../middleware/auth";
import { AppError } from "../../lib/errors";

export const walletRouter = Router();

walletRouter.get("/balance", requireAuth, async (request, response) => {
  const balance = await getBalance(request.userId!);
  response.json(balance);
});

walletRouter.get("/transactions", requireAuth, async (request, response) => {
  const requested = Number.parseInt(request.query.limit as string, 10);
  const limit = Number.isFinite(requested)
    ? Math.min(Math.max(requested, 1), MAX_LIST_LIMIT)
    : 50;
  const transactions = await getTransactions(request.userId!, limit);
  response.json({ transactions });
});

walletRouter.post("/deposit", requireAuth, async (request, response) => {
  const parsed = depositSchema.safeParse(request.body);

  if (!parsed.success) {
    const details = parsed.error.errors.map((e) => e.message).join("; ");
    throw new AppError(400, "INVALID_INPUT", details);
  }

  const result = await deposit(request.userId!, parsed.data as DepositInput);
  response.json(result);
});

walletRouter.post("/release", requireAuth, async (request, response) => {
  const parsed = releaseSchema.safeParse(request.body);

  if (!parsed.success) {
    const details = parsed.error.errors.map((e) => e.message).join("; ");
    throw new AppError(400, "INVALID_INPUT", details);
  }

  const { contractId } = request.body as { contractId: string };

  if (!contractId) {
    throw new AppError(400, "INVALID_INPUT", "O ID do contrato é obrigatório.");
  }

  const releaseInput: ReleaseInput | undefined = parsed.data ?? undefined;
  const result = await release(contractId, request.userId!, releaseInput);
  response.json(result);
});

walletRouter.post("/refund", requireAuth, async (request, response) => {
  const { contractId } = request.body as { contractId: string };

  if (!contractId) {
    throw new AppError(400, "INVALID_INPUT", "O ID do contrato é obrigatório.");
  }

  const result = await refund(contractId, request.userId!);
  response.json(result);
});
