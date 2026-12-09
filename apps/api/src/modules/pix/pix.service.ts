// Made by Hexo
import { prisma } from "../../db/prisma";

interface PixData {
  pixKey: string;
}

/** Returns the user's PIX key (CPF) for deposits. */
export async function getPixData(userId: string): Promise<PixData> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { cpf: true },
  });

  // If user doesn't have CPF, return a placeholder
  const pixKey = user?.cpf || "000.000.000-00";

  return { pixKey };
}
