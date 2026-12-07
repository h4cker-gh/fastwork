// Made by Hexo
import type { Prisma } from "@prisma/client";
import type { NotificationItem, NotificationType } from "@fastwork/shared";
import { prisma } from "../../db/prisma";
import { AppError } from "../../lib/errors";

const notificationSelect = {
  id: true,
  type: true,
  message: true,
  readAt: true,
  createdAt: true,
} as const;

type CreateNotificationInput = {
  userId: string;
  type: NotificationType;
  message: string;
};

type NotificationRow = {
  id: string;
  type: string;
  message: string;
  readAt: Date | null;
  createdAt: Date;
};

function toNotificationItem(notification: NotificationRow): NotificationItem {
  return {
    id: notification.id,
    type: notification.type as NotificationType,
    message: notification.message,
    readAt: notification.readAt?.toISOString() ?? null,
    createdAt: notification.createdAt.toISOString(),
  };
}

/** Creates a notification, optionally inside an existing transaction. */
export async function createNotification(
  db: Prisma.TransactionClient,
  input: CreateNotificationInput,
): Promise<void> {
  await db.notification.create({ data: input });
}

/** Returns the latest notifications and the unread count for the user. */
export async function listNotifications(userId: string) {
  const [notifications, unreadCount] = await prisma.$transaction([
    prisma.notification.findMany({
      where: { userId },
      select: notificationSelect,
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.notification.count({ where: { userId, readAt: null } }),
  ]);

  return {
    notifications: notifications.map(toNotificationItem),
    unreadCount,
  };
}

/** Marks one notification as read, only when it belongs to the user. */
export async function markNotificationRead(userId: string, notificationId: string) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
    select: notificationSelect,
  });

  if (!notification) {
    throw new AppError(404, "NOT_FOUND", "Notificação não encontrada.");
  }

  if (notification.readAt) {
    return toNotificationItem(notification);
  }

  const updated = await prisma.notification.update({
    where: { id: notificationId },
    data: { readAt: new Date() },
    select: notificationSelect,
  });

  return toNotificationItem(updated);
}

/** Marks every unread notification of the user as read. */
export async function markAllNotificationsRead(userId: string) {
  const result = await prisma.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() },
  });

  return result.count;
}
