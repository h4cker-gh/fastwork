// Made by Hexo
import { Router } from "express";
import { sendMessageSchema } from "@fastwork/shared";
import { sendMessage, getContractThread, getInbox } from "./messages.service";
import { AppError } from "../../lib/errors";
import { requireAuth } from "../../middleware/auth";

export const messagesRouter = Router();

messagesRouter.get("/inbox", requireAuth, async (request, response) => {
  const inbox = await getInbox(request.userId!);
  response.json({ inbox });
});

messagesRouter.get("/contract/:contractId", requireAuth, async (request, response) => {
  const thread = await getContractThread(request.params.contractId as string, request.userId!);
  response.json(thread);
});

messagesRouter.post("/contract/:contractId", requireAuth, async (request, response) => {
  const input = sendMessageSchema.parse(request.body);
  const msg = await sendMessage(request.userId!, request.params.contractId as string, input);
  response.status(201).json({ message: msg });
});
