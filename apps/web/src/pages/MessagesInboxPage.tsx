import { useQuery } from "@tanstack/react-query";
import type { InboxItem } from "@fastwork/shared";
import { MessageSquare, SearchX } from "lucide-react";
import { Button, ButtonLink } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ListSkeleton } from "../components/ui/ListSkeleton";
import { PageHeader } from "../components/ui/PageHeader";
import { InboxRow } from "../features/messages/components/InboxRow";
import { apiRequest } from "../lib/api";

/** Inbox with one conversation per contract. */
export function MessagesInboxPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["messages-inbox"],
    queryFn: () => apiRequest<{ inbox: InboxItem[] }>("/messages/inbox"),
  });

  const inbox = data?.inbox ?? [];

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        title="Mensagens"
        description="Converse com clientes e freelancers nos seus contratos."
      />

      {isLoading ? (
        <ListSkeleton count={4} className="sm:grid-cols-1 xl:grid-cols-2" />
      ) : error ? (
        <EmptyState
          icon={SearchX}
          title="Não foi possível carregar as mensagens"
          description={error.message}
          action={
            <Button size="sm" variant="secondary" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          }
        />
      ) : inbox.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="Nenhuma conversa ainda"
          description="Quando você tiver um contrato ativo, a conversa aparecerá aqui."
          action={
            <ButtonLink to="/projetos" size="sm" variant="secondary">
              Explorar projetos
            </ButtonLink>
          }
        />
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {inbox.map((item) => (
            <InboxRow key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
