// Made by Hexo
import { z } from "zod";

export const depositSchema = z.object({
  amountCents: z
    .number()
    .int()
    .min(100, "O depósito deve ser de pelo menos R$ 1,00.")
    .max(10_000_000_000, "O valor excede o limite."),
});

export type DepositInput = z.infer<typeof depositSchema>;

export const releaseSchema = z.object({
  amountCents: z
    .number()
    .int()
    .min(100, "O valor deve ser de pelo menos R$ 1,00.")
    .optional(),
});

export type ReleaseInput = z.infer<typeof releaseSchema>;

export type TransactionItem = {
  id: string;
  type: string;
  amountCents: number;
  description: string;
  createdAt: string;
};

export type WalletBalance = {
  balanceCents: number;
  transactions: TransactionItem[];
};
