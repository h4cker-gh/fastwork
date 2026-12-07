// Made by Hexo
import { z } from "zod";
import { cpfSchema, phoneSchema } from "./documents";

/** Full name: letters (including accents), numbers and single spaces only. */
export const NAME_PATTERN = /^[\p{L}\p{N}]+(?: [\p{L}\p{N}]+)*$/u;
export const NAME_PATTERN_MESSAGE = "O nome deve conter apenas letras, números e espaços.";

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Informe seu nome completo.")
      .max(80, "O nome deve ter no máximo 80 caracteres.")
      .regex(NAME_PATTERN, NAME_PATTERN_MESSAGE),
    email: z.string().trim().toLowerCase().email("Informe um e-mail válido."),
    phone: phoneSchema,
    cpf: cpfSchema,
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

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Informe um e-mail válido."),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(1, "O link de recuperação é inválido."),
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

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export type UserRole = "USER" | "ADMIN";

/** Profile data that is safe to expose to any visitor. */
export type PublicProfile = {
  id: string;
  name: string;
  role: UserRole;
  bio: string | null;
  avatarUrl: string | null;
  skills: string[];
  createdAt: string;
  completedProjects: number;
  totalEarningsCents: number;
};

/** Profile of the signed-in user, including private account data. */
export type AuthUser = Omit<PublicProfile, "completedProjects" | "totalEarningsCents"> & {
  email: string;
  phone: string | null;
  cpf: string | null;
};
