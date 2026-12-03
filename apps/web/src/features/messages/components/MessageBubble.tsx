import type { MessageItem } from "@fastwork/shared";
import { Avatar } from "../../../components/ui/Avatar";
import { cn } from "../../../lib/cn";
import { formatDateTime } from "../../../lib/formatters";

type MessageBubbleProps = {
  message: MessageItem;
  isMine: boolean;
};

/** Chat bubble aligned to the sender, with avatar on incoming messages. */
export function MessageBubble({ message, isMine }: MessageBubbleProps) {
  return (
    <div className={cn("flex w-full", isMine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "flex max-w-[85%] items-end gap-2 sm:max-w-[75%]",
          isMine && "flex-row-reverse",
        )}
      >
        {!isMine && (
          <Avatar name={message.sender.name} src={message.sender.avatarUrl} size="sm" />
        )}
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5",
            isMine
              ? "rounded-br-md bg-primary text-primary-foreground"
              : "rounded-bl-md bg-surface text-foreground ring-1 ring-inset ring-border",
          )}
        >
          {!isMine && (
            <p className="mb-1 text-xs font-semibold text-muted-foreground">
              {message.sender.name}
            </p>
          )}
          <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.body}</p>
          <p
            className={cn(
              "mt-1 text-[11px] tabular-nums",
              isMine ? "text-primary-foreground/70" : "text-muted-foreground",
            )}
          >
            {formatDateTime(message.createdAt)}
          </p>
        </div>
      </div>
    </div>
  );
}
