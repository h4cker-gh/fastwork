// Made by Hexo
import { Router } from "express";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "./notifications.service";
import { requireAuth } from "../../middleware/auth";

export const notificationsRouter = Router();

notificationsRouter.get("/", requireAuth, async (request, response) => {
  const result = await listNotifications(request.userId!);
  response.json(result);
});

notificationsRouter.patch("/read-all", requireAuth, async (request, response) => {
  const updated = await markAllNotificationsRead(request.userId!);
  response.json({ updated });
});

notificationsRouter.patch("/:id/read", requireAuth, async (request, response) => {
  const notification = await markNotificationRead(
    request.userId!,
    request.params.id as string,
  );
  response.json({ notification });
});
