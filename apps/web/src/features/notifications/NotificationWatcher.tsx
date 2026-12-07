// Made by Hexo
import type { NotificationItem } from "@fastwork/shared";
import { useEffect, useRef } from "react";
import { showToast } from "../../components/ui/Toast";

type NotificationWatcherProps = {
  notifications?: NotificationItem[];
};

const EMPTY_NOTIFICATIONS: NotificationItem[] = [];

/**
 * Shows a toast when polling finds notifications that were not in the previous
 * batch. The first batch only seeds the known ids, avoiding a toast storm on login.
 */
export function NotificationWatcher({ notifications }: NotificationWatcherProps) {
  const knownIds = useRef<Set<string> | null>(null);
  const items = notifications ?? EMPTY_NOTIFICATIONS;

  useEffect(() => {
    if (knownIds.current === null) {
      knownIds.current = new Set(items.map((notification) => notification.id));
      return;
    }

    const newNotifications = items.filter(
      (notification) => !knownIds.current?.has(notification.id),
    );

    for (const notification of [...newNotifications].reverse()) {
      showToast({
        variant: "info",
        title: "Nova notificação",
        description: notification.message,
      });
    }

    knownIds.current = new Set(items.map((notification) => notification.id));
  }, [items]);

  return null;
}
