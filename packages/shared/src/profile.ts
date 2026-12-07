// Made by Hexo
import { z } from "zod";
import { NAME_PATTERN, NAME_PATTERN_MESSAGE } from "./auth";
import { cpfSchema, phoneSchema } from "./documents";

export const MAX_SKILLS = 10;
export const MAX_SKILL_LENGTH = 30;
export const MAX_BIO_LENGTH = 500;

/** Payload for `PATCH /api/users/me`. Omitted fields are left unchanged. */
export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome completo.")
    .max(80, "O nome deve ter no máximo 80 caracteres.")
    .regex(NAME_PATTERN, NAME_PATTERN_MESSAGE),
  phone: phoneSchema.optional(),
  cpf: cpfSchema.optional(),
  bio: z
    .string()
    .trim()
    .max(MAX_BIO_LENGTH, `A bio deve ter no máximo ${MAX_BIO_LENGTH} caracteres.`)
    .optional(),
  skills: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Informe uma habilidade válida.")
        .max(MAX_SKILL_LENGTH, `Cada habilidade deve ter no máximo ${MAX_SKILL_LENGTH} caracteres.`),
    )
    .max(MAX_SKILLS, `Informe no máximo ${MAX_SKILLS} habilidades.`)
    .optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
