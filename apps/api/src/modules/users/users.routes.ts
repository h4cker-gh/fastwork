// Made by Hexo
import express, { Router } from "express";
import { updateProfileSchema } from "@fastwork/shared";
import { AppError } from "../../lib/errors";
import { requireAuth } from "../../middleware/auth";
import { removeAvatar, saveAvatar } from "./avatar.service";
import { getPublicProfile, updateProfile } from "./users.service";

export const usersRouter = Router();

const UNSUPPORTED_MEDIA_TYPE_MESSAGE = "Envie uma imagem PNG, JPEG ou WebP.";

usersRouter.patch("/me", requireAuth, async (request, response) => {
  const input = updateProfileSchema.parse(request.body);
  const user = await updateProfile(request.userId!, input);

  response.json({ user });
});

usersRouter.post(
  "/me/avatar",
  requireAuth,
  express.raw({
    type: ["image/png", "image/jpeg", "image/webp"],
    limit: "2mb",
  }),
  async (request, response) => {
    if (!Buffer.isBuffer(request.body)) {
      throw new AppError(415, "UNSUPPORTED_MEDIA_TYPE", UNSUPPORTED_MEDIA_TYPE_MESSAGE);
    }

    const user = await saveAvatar(
      request.userId!,
      request.body,
      request.headers["content-type"] ?? "",
    );

    response.json({ user });
  },
);

usersRouter.delete("/me/avatar", requireAuth, async (request, response) => {
  const user = await removeAvatar(request.userId!);

  response.json({ user });
});

usersRouter.get("/:id", async (request, response) => {
  const user = await getPublicProfile(request.params.id);

  if (!user) {
    throw new AppError(404, "USER_NOT_FOUND", "Usuário não encontrado.");
  }

  response.json({ user });
});
