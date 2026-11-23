// Made by Hexo
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AuthUser } from "@fastwork/shared";
import { env } from "../../config/env";
import { prisma } from "../../db/prisma";
import { AppError } from "../../lib/errors";
import { publicUserSelect, toAuthUser } from "../auth/auth.service";

const DEFAULT_UPLOADS_DIR = path.resolve(process.cwd(), "uploads");

export const uploadsDir = env.UPLOADS_DIR ? path.resolve(env.UPLOADS_DIR) : DEFAULT_UPLOADS_DIR;
export const avatarsDir = path.join(uploadsDir, "avatars");

const AVATAR_URL_PREFIX = "/api/uploads/avatars/";
const INVALID_IMAGE_MESSAGE = "Envie uma imagem PNG, JPEG ou WebP.";

type ImageFormat = "png" | "jpg" | "webp";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff]);
const RIFF_SIGNATURE = Buffer.from("RIFF", "ascii");
const WEBP_SIGNATURE = Buffer.from("WEBP", "ascii");

/** Detects the image format from magic bytes, ignoring headers and filenames. */
function detectImageFormat(bytes: Buffer): ImageFormat | null {
  if (bytes.length >= PNG_SIGNATURE.length && bytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    return "png";
  }

  if (bytes.length >= JPEG_SIGNATURE.length && bytes.subarray(0, JPEG_SIGNATURE.length).equals(JPEG_SIGNATURE)) {
    return "jpg";
  }

  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).equals(RIFF_SIGNATURE) &&
    bytes.subarray(8, 12).equals(WEBP_SIGNATURE)
  ) {
    return "webp";
  }

  return null;
}

/** Builds the public URL served by the API for an avatar file. */
export function toAvatarUrl(filename: string): string {
  return `${AVATAR_URL_PREFIX}${filename}`;
}

/** Creates the upload directory tree. Safe to call repeatedly. */
export function ensureUploadsDir(): void {
  mkdirSync(avatarsDir, { recursive: true });
}

async function removeFile(filePath: string): Promise<void> {
  try {
    await unlink(filePath);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;

    if (code !== "ENOENT") {
      console.error("Failed to remove an upload file.", code ?? error);
    }
  }
}

/** Removes the file referenced by an avatar URL, ignoring missing files and foreign paths. */
export async function deleteAvatarFile(avatarUrl: string | null): Promise<void> {
  if (!avatarUrl || !avatarUrl.startsWith(AVATAR_URL_PREFIX)) {
    return;
  }

  const filename = path.basename(avatarUrl);
  await removeFile(path.join(avatarsDir, filename));
}

/** Stores a new avatar for the user, replacing (and deleting) the previous file. */
export async function saveAvatar(
  userId: string,
  bytes: Buffer,
  _declaredContentType: string,
): Promise<AuthUser> {
  const format = detectImageFormat(bytes);

  if (!format) {
    throw new AppError(400, "INVALID_IMAGE", INVALID_IMAGE_MESSAGE);
  }

  const current = await prisma.user.findUnique({
    where: { id: userId },
    select: { avatarUrl: true },
  });

  if (!current) {
    throw new AppError(404, "USER_NOT_FOUND", "Usuário não encontrado.");
  }

  ensureUploadsDir();

  const filename = `${randomUUID()}.${format}`;
  const filePath = path.join(avatarsDir, filename);

  await writeFile(filePath, bytes);

  let user;

  try {
    user = await prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: toAvatarUrl(filename) },
      select: publicUserSelect,
    });
  } catch (error) {
    await removeFile(filePath);
    throw error;
  }

  await deleteAvatarFile(current.avatarUrl);

  return toAuthUser(user);
}

/** Clears the user's avatar and deletes the stored file. */
export async function removeAvatar(userId: string): Promise<AuthUser> {
  const current = await prisma.user.findUnique({
    where: { id: userId },
    select: { avatarUrl: true },
  });

  if (!current) {
    throw new AppError(404, "USER_NOT_FOUND", "Usuário não encontrado.");
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl: null },
    select: publicUserSelect,
  });

  await deleteAvatarFile(current.avatarUrl);

  return toAuthUser(user);
}
