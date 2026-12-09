import { Router } from "express";
import { deposit } from "../wallet/wallet.service";
import { AppError } from "../../lib/errors";
import { prisma } from "../../db/prisma";

export const simulatedBankRouter = Router();

function toPublicBankUser(user: { id: string; name: string; email: string; avatarUrl: string | null }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
  };
}

/**
 * Lists FastWork users for the simulated bank (MVP helper).
 * Returns only non-sensitive fields needed to identify the deposit target.
 */
simulatedBankRouter.get("/users", async (_request, response) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, avatarUrl: true },
  });

  response.json({ users: users.map(toPublicBankUser) });
});

/**
 * Simulated Bank deposit endpoint.
 * Accepts userId or email to identify the FastWork account.
 */
simulatedBankRouter.post("/deposit", async (request, response) => {
  const { userId, email, amountCents } = request.body ?? {};

  if ((!userId && !email) || !amountCents || amountCents <= 0) {
    throw new AppError(
      400,
      "INVALID_INPUT",
      "Informe o usuário (id ou e-mail) e um valor maior que zero.",
    );
  }

  let resolvedUserId = userId as string | undefined;

  if (!resolvedUserId && email) {
    const user = await prisma.user.findUnique({
      where: { email: String(email).toLowerCase().trim() },
      select: { id: true },
    });

    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "Usuário FastWork não encontrado para este e-mail.");
    }

    resolvedUserId = user.id;
  }

  const result = await deposit(resolvedUserId!, { amountCents: Number(amountCents) });

  response.json(result);
});
