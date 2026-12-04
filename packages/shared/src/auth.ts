// Made by Hexo
import { z } from "zod";

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Informe seu nome completo.")
      .max(80, "O nome deve ter no máximo 80 caracteres."),
    email: z.string().trim().toLowerCase().email("Informe um e-mail válido."),
    password: z
      .string()
      .min(8, "A senha deve ter pelo menos 8 caracteres.")
      .max(128, "A senha deve ter no máximo 128 caracteres."),
    passwordConfirmation: z.string().min(1, "Confirme sua senha."),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "As senhas não coincidem.",
    path: ["passwordConfirmation"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe sua senha."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export type UserRole = "USER" | "ADMIN";

/** Profile data that is safe to expose to any visitor. */
export type PublicProfile = {
  id: string;
  name: string;
  role: UserRole;
  bio: string | null;
  avatarUrl: string | null;
  email: string;
  skills: string[];
  createdAt: string;
  completedProjects: number;
  totalEarningsCents: number;
};

/** Profile of the signed-in user, including private account data. */
export type AuthUser = PublicProfile & {
  email: string;
};
