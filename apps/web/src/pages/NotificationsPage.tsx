// Made by Hexo
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { NotificationItem } from "@fastwork/shared";
import { Bell, CheckCheck, Clock, SearchX } from "lucide-react";
import { Button, ButtonLink } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ListSkeleton } from "../components/ui/ListSkeleton";
import { PageHeader } from "../components/ui/PageHeader";
import { showToast } from "../components/ui/Toast";
import {
  NOTIFICATIONS_QUERY_KEY,
  useNotifications,
} from "../features/notifications/useNotifications";
import { apiRequest } from "../lib/api";
import { cn } from "../lib/cn";
import { formatDateTime } from "../lib/formatters";

type NotificationCardProps = {
  notification: NotificationItem;
  isMarking: boolean;
  onMarkRead: () => void;
};

function NotificationCard({ notification, isMarking, onMarkRead }: NotificationCardProps) {
  const isUnread = !notification.readAt;

  return (
    <article
      className={cn(
        "rounded-2xl border p-4 sm:p-5",
        isUnread ? "border-primary/30 bg-primary/5" : "border-border bg-card",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "mt-0.5 rounded-full p-2",
            isUnread ? "bg-primary/10 text-primary" : "bg-surface text-muted-foreground",
          )}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="break-words text-sm leading-6 text-foreground">
            {notification.message}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDateTime(notification.createdAt)}
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 font-medium",
                isUnread
                  ? "bg-primary/10 text-primary"
                  : "bg-surface text-muted-foreground",
              )}
            >
              {isUnread ? "Não lida" : "Lida"}
            </span>
          </div>
        </div>
      </div>

      {isUnread && (
        <div className="mt-3 flex justify-end border-t border-border/70 pt-3">
          <Button size="sm" variant="ghost" isLoading={isMarking} onClick={onMarkRead}>
            Marcar como lida
          </Button>
        </div>
      )}
    </article>
  );
}

/** Full notification inbox with read/unread state and timestamps. */
export function NotificationsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useNotifications();
  const notifications = data?.notifications ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  const markRead = useMutation({
    mutationFn: (notificationId: string) =>
      apiRequest<{ notification: NotificationItem }>(
        `/notifications/${notificationId}/read`,
        { method: "PATCH" },
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
    onError: (mutationError) => {
      showToast({
        variant: "error",
        title: "Falha ao marcar como lida",
        description: mutationError.message,
      });
    },
  });

  const markAllRead = useMutation({
    mutationFn: () =>
      apiRequest<{ updated: number }>("/notifications/read-all", { method: "PATCH" }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      showToast({ variant: "success", title: "Notificações marcadas como lidas" });
    },
    onError: (mutationError) => {
      showToast({
        variant: "error",
        title: "Falha ao marcar notificações",
        description: mutationError.message,
      });
    },
  });

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        title="Notificações"
        description="Acompanhe propostas, mensagens, contratos e pagamentos."
        actions={
          <Button
            size="sm"
            variant="secondary"
            disabled={unreadCount === 0}
            isLoading={markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Marcar todas como lidas
          </Button>
        }
      />

      {isLoading ? (
        <ListSkeleton count={4} className="xl:grid-cols-2" />
      ) : error ? (
        <EmptyState
          icon={SearchX}
          title="Não foi possível carregar as notificações"
          description={error.message}
          action={
            <Button size="sm" variant="secondary" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          }
        />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Nenhuma notificação por aqui"
          description="Quando alguém enviar uma proposta, mensagem ou atualizar um contrato, você verá tudo aqui."
          action={
            <ButtonLink to="/projetos" size="sm" variant="secondary">
              Explorar projetos
            </ButtonLink>
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {unreadCount > 0
              ? `${unreadCount} ${unreadCount === 1 ? "notificação não lida" : "notificações não lidas"}`
              : "Todas as notificações foram lidas."}
          </p>

          <div className="grid gap-3 xl:grid-cols-2">
            {notifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                isMarking={
                  markRead.isPending && markRead.variables === notification.id
                }
                onMarkRead={() => markRead.mutate(notification.id)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
