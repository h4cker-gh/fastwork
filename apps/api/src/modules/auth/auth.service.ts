// Made by Hexo
import type { AuthUser, LoginInput, RegisterInput } from "@fastwork/shared";
import { prisma } from "../../db/prisma";
import { AppError } from "../../lib/errors";
import { hashPassword, verifyPassword } from "../../lib/password";
import { splitSkills } from "../../lib/skills";

type UserProfile = {
  id: string;
  name: string;
  email: string;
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

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email,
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
