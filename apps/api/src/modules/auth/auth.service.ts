// Made by Hexo
import { createHash, randomBytes } from "node:crypto";
import type {
  AuthUser,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from "@fastwork/shared";
import { env } from "../../config/env";
import { prisma } from "../../db/prisma";
import { AppError } from "../../lib/errors";
import { sendPasswordResetEmail } from "../../lib/mailer";
import { hashPassword, verifyPassword } from "../../lib/password";
import { splitSkills } from "../../lib/skills";

type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  cpf: string | null;
  role: string;
  bio: string | null;
  avatarUrl: string | null;
  skills: string | null;
  createdAt: Date;
};

export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  cpf: true,
  role: true,
  bio: true,
  avatarUrl: true,
  skills: true,
  createdAt: true,
} as const;

/** Converts a database user into the shape returned by the API. */
export function toAuthUser(user: UserProfile): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    cpf: user.cpf,
    role: user.role as AuthUser["role"],
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    skills: splitSkills(user.skills),
    createdAt: user.createdAt.toISOString(),
  };
}

/** Creates a user and their wallet. Emails are stored in lowercase. */
export async function registerUser(input: RegisterInput): Promise<AuthUser> {
  const email = input.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    throw new AppError(409, "EMAIL_IN_USE", "Este e-mail já está cadastrado.");
  }

  const existingCpf = await prisma.user.findUnique({
    where: { cpf: input.cpf },
    select: { id: true },
  });

  if (existingCpf) {
    throw new AppError(409, "CPF_IN_USE", "Este CPF já está cadastrado.");
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email,
      phone: input.phone,
      cpf: input.cpf,
      passwordHash,
      wallet: { create: {} },
    },
    select: publicUserSelect,
  });

  return toAuthUser(user);
}

/** Validates credentials and returns the authenticated user. */
export async function authenticateUser(input: LoginInput): Promise<AuthUser> {
  const email = input.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  const passwordMatches = user
    ? await verifyPassword(user.passwordHash, input.password)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError(401, "INVALID_CREDENTIALS", "E-mail ou senha incorretos.");
  }

  return toAuthUser(user);
}

/** Finds a public user profile by ID. */
export async function getUserById(userId: string): Promise<AuthUser | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });

  return user ? toAuthUser(user) : null;
}

function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Creates a single-use reset token and sends it by email.
 * Unknown addresses are ignored so the endpoint does not reveal registered accounts.
 */
export async function requestPasswordReset(input: ForgotPasswordInput): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
    select: { id: true, name: true, email: true },
  });

  if (!user) {
    return;
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + env.PASSWORD_RESET_TTL_MINUTES * 60 * 1000);

  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
    prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash: hashResetToken(token), expiresAt },
    }),
  ]);

  const resetUrl = `${env.APP_URL.replace(/\/+$/, "")}/redefinir-senha?token=${token}`;

  try {
    await sendPasswordResetEmail(user.email, user.name, resetUrl);
  } catch (error) {
    console.error("Could not send the password reset email.", error);
  }
}

/** Consumes a valid reset token and replaces the user's password. */
export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashResetToken(input.token) },
    select: { id: true, userId: true, expiresAt: true },
  });

  if (!record || record.expiresAt.getTime() <= Date.now()) {
    if (record) {
      await prisma.passwordResetToken.delete({ where: { id: record.id } }).catch(() => undefined);
    }

    throw new AppError(
      400,
      "INVALID_RESET_TOKEN",
      "O link de recuperação é inválido ou expirou. Solicite um novo.",
    );
  }

  const passwordHash = await hashPassword(input.password);

  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } }),
  ]);
}
