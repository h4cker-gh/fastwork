// Made by Hexo
import { Prisma } from "@prisma/client";
import type { AuthUser, PublicProfile, UpdateProfileInput } from "@fastwork/shared";
import { prisma } from "../../db/prisma";
import { AppError } from "../../lib/errors";
import { joinSkills, splitSkills } from "../../lib/skills";
import { publicUserSelect, toAuthUser } from "../auth/auth.service";

const publicProfileSelect = {
  id: true,
  name: true,
  role: true,
  bio: true,
  avatarUrl: true,
  skills: true,
  createdAt: true,
} as const;

function isRecordNotFound(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025";
}

/** Updates the signed-in user's profile fields, leaving omitted fields unchanged. */
export async function updateProfile(
  userId: string,
  input: UpdateProfileInput,
): Promise<AuthUser> {
  const data: Prisma.UserUpdateInput = { name: input.name };

  if (input.bio !== undefined) {
    const bio = input.bio.trim();
    data.bio = bio.length > 0 ? bio : null;
  }

  if (input.skills !== undefined) {
    data.skills = joinSkills(input.skills);
  }

  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: publicUserSelect,
    });

    return toAuthUser(user);
  } catch (error) {
    if (isRecordNotFound(error)) {
      throw new AppError(404, "USER_NOT_FOUND", "Usuário não encontrado.");
    }

    throw error;
  }
}

/** Returns the public profile of a user, or null when it does not exist. */
export async function getPublicProfile(userId: string): Promise<PublicProfile | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicProfileSelect,
  });

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    role: user.role as PublicProfile["role"],
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    skills: splitSkills(user.skills),
    createdAt: user.createdAt.toISOString(),
  };
}
