import type { InboxItem } from "@fastwork/shared";
import { Clock, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar } from "../../../components/ui/Avatar";
import { formatDateTime } from "../../../lib/formatters";
import { contractStatus } from "../../../lib/status";

type InboxRowProps = {
  item: InboxItem;
};

/** One conversation row in the messages inbox. */
export function InboxRow({ item }: InboxRowProps) {
  const status = contractStatus(item.status);
  const hasMessage = item.lastMessage.body.trim().length > 0;

  return (
    <Link
      to={`/mensagens/${item.id}`}
      className="block min-w-0 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-border-hover hover:bg-surface/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex min-w-0 items-start gap-3">
        <Avatar name={item.partner.name} src={item.partner.avatarUrl} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 truncate font-medium text-foreground">{item.projectTitle}</p>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${status.className}`}
            >
              {status.label}
            </span>
          </div>

          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            com {item.partner.name}
          </p>

          <p className="mt-1.5 line-clamp-1 text-sm text-muted-foreground">
            {hasMessage ? (
              <>
                <span className="font-medium text-foreground">{item.lastMessage.senderName}:</span>{" "}
                {item.lastMessage.body}
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                Nenhuma mensagem ainda
              </span>
            )}
          </p>

          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {hasMessage
              ? formatDateTime(item.lastMessage.createdAt)
              : "Comece a conversa"}
          </p>
        </div>
      </div>
    </Link>
  );
}
