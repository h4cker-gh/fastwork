import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ContractThread, MessageItem } from "@fastwork/shared";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Button, ButtonLink } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { useAuth } from "../features/auth/AuthContext";
import { MessageBubble } from "../features/messages/components/MessageBubble";
import { MessageComposer } from "../features/messages/components/MessageComposer";
import { ApiError, apiRequest } from "../lib/api";

/** Contract chat with polling, send feedback and auto-scroll. */
export function MessageThreadPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  const threadQuery = useQuery({
    queryKey: ["message-thread", id],
    queryFn: () => apiRequest<ContractThread>(`/messages/contract/${id}`),
    enabled: Boolean(id),
    refetchInterval: 5000,
  });

  const sendMutation = useMutation({
    mutationFn: (body: string) =>
      apiRequest<{ message: MessageItem }>(`/messages/contract/${id}`, {
        method: "POST",
        body: { body },
      }),
    onSuccess: () => {
      setSendError(null);
      void queryClient.invalidateQueries({ queryKey: ["message-thread", id] });
      void queryClient.invalidateQueries({ queryKey: ["messages-inbox"] });
    },
    onError: (error) => {
      setSendError(
        error instanceof ApiError ? error.message : "Não foi possível enviar a mensagem.",
      );
    },
  });

  const messages = threadQuery.data?.messages ?? [];
  const messageCount = messages.length;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messageCount]);

  if (threadQuery.isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4">
        <div className="h-10 w-52 animate-pulse rounded-lg bg-surface" aria-hidden="true" />
        <div className="h-[55vh] animate-pulse rounded-2xl border border-border bg-card" aria-hidden="true" />
      </div>
    );
  }

  if (threadQuery.error || !threadQuery.data) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="Conversa indisponível"
        description={
          threadQuery.error instanceof Error
            ? threadQuery.error.message
            : "Você não tem acesso a esta conversa."
        }
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => void threadQuery.refetch()}>
              Tentar novamente
            </Button>
            <ButtonLink to="/mensagens" size="sm" variant="ghost">
              Voltar à caixa de entrada
            </ButtonLink>
          </div>
        }
      />
    );
  }

  const thread = threadQuery.data;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ButtonLink to="/mensagens" variant="ghost" size="sm" aria-label="Voltar às mensagens">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-foreground sm:text-xl">
              {thread.projectTitle}
            </h1>
            <p className="text-xs text-muted-foreground">
              {messageCount} {messageCount === 1 ? "mensagem" : "mensagens"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100dvh-20rem)] min-h-[320px] flex-col overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <span className="rounded-full bg-surface p-3 text-muted-foreground ring-1 ring-border">
                <MessageSquare className="h-7 w-7" aria-hidden="true" />
              </span>
              <p className="text-sm text-muted-foreground">
                Nenhuma mensagem ainda. Inicie a conversa abaixo.
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                isMine={message.sender.id === user?.id}
              />
            ))
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-border bg-background/60 p-3">
          <MessageComposer
            onSend={(body) => sendMutation.mutateAsync(body).then(() => undefined)}
            isSending={sendMutation.isPending}
            error={sendError}
          />
        </div>
      </div>
    </div>
  );
}
