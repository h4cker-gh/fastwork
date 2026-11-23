import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { MessageSquare, Clock } from "lucide-react";
import { cn } from "../lib/cn";
import { Avatar } from "../components/ui/Avatar";

type InboxItem = {
  id: string;
  projectTitle: string;
  status: string;
  lastMessage: {
    body: string;
    createdAt: string;
    senderName: string;
  };
  partner: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
};

type InboxList = { inbox: InboxItem[] };

export function MessagesInboxPage() {
  const { data, isLoading } = useQuery<InboxList>({
    queryKey: ["messages-inbox"],
    queryFn: async () => {
      const resp = await fetch("/api/messages/inbox");
      if (!resp.ok) throw new Error("Falha ao carregar mensagens");
      return resp.json();
    },
  });

  const inbox = data?.inbox ?? [];

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Caixa de Entrada</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Conversas com seus contratos ativos.
        </p>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          Carregando...
        </div>
      ) : inbox.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <MessageSquare className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 text-muted-foreground">
            Nenhuma conversa ainda.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {inbox.map((item) => (
            <Link
              key={item.id}
              to={`/mensagens/${item.id}`}
              className="block rounded-xl border bg-card p-4 transition-colors hover:border-border-hover"
            >
              <div className="flex items-start gap-3">
                <Avatar
                  name={item.partner.name}
                  src={item.partner.avatarUrl}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium text-foreground">
                      {item.projectTitle}
                    </p>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
                        item.status === "COMPLETED" && "bg-success/20 text-success",
                        item.status === "CANCELLED" && "bg-danger/20 text-danger",
                        item.status === "IN_PROGRESS" && "bg-primary/20 text-primary",
                        item.status === "DELIVERED" && "bg-info/20 text-info",
                        item.status === "REVISION" && "bg-warning/20 text-warning",
                        item.status === "AWAITING_DEPOSIT" && "bg-warning/20 text-warning",
                        item.status === "FUNDED" && "bg-info/20 text-info",
                      )}
                    >
                      {item.status === "COMPLETED" && "Concluído"}
                      {item.status === "CANCELLED" && "Cancelado"}
                      {item.status === "IN_PROGRESS" && "Em andamento"}
                      {item.status === "DELIVERED" && "Entregue"}
                      {item.status === "REVISION" && "Em revisão"}
                      {item.status === "AWAITING_DEPOSIT" && "Aguardando depósito"}
                      {item.status === "FUNDED" && "Bloqueado"}
                      {item.status !== "COMPLETED" &&
                        item.status !== "CANCELLED" &&
                        item.status !== "IN_PROGRESS" &&
                        item.status !== "DELIVERED" &&
                        item.status !== "REVISION" &&
                        item.status !== "AWAITING_DEPOSIT" &&
                        item.status !== "FUNDED" &&
                        item.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {item.lastMessage.senderName}: {item.lastMessage.body}
                  </p>
                  <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {new Date(item.lastMessage.createdAt).toLocaleDateString("pt-BR")}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
