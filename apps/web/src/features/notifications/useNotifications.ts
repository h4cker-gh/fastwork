// Made by Hexo
import { useQuery } from "@tanstack/react-query";
import type { NotificationList } from "@fastwork/shared";
import { apiRequest } from "../../lib/api";

export const NOTIFICATIONS_QUERY_KEY = ["notifications"] as const;

/** Polls the notification inbox and keeps the badge and page in sync. */
export function useNotifications() {
  return useQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: () => apiRequest<NotificationList>("/notifications"),
    staleTime: 10_000,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });
}
