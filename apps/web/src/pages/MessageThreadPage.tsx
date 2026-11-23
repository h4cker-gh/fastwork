import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Send, ArrowLeft } from "lucide-react";
import { useAuth } from "../features/auth/AuthContext";
import { apiRequest } from "../lib/api";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";

type MessageItem = {
  id: string;
  body: string;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
};

type ContractThread = {
  id: string;
  messages: MessageItem[];
  projectTitle: string;
};

export function MessageThreadPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  if (!id) return null;

  const { data, isLoading, refetch } = useQuery<ContractThread>({
    queryKey: ["message-thread", id],
    queryFn: async () => {
      const resp = await apiRequest<ContractThread>(`/messages/contract/${id}`);
      return resp;
    },
    refetchInterval: 5000,
  });

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;

    const resp = await fetch(`/api/messages/contract/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ body: message.trim() }),
    });

    if (resp.ok) {
      setMessage("");
      refetch();
      inputRef.current?.focus();
    }
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data?.messages.length]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          Carregando conversa...
        </div>
      </div>
    );
  }

  const messages = data?.messages ?? [];
  const projectTitle = data?.projectTitle ?? "";

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/mensagens">
          <ArrowLeft className="h-5 w-5 text-muted-foreground hover:text-foreground" />
        </Link>
        <div>
          <h1 className="text-lg font-semibold text-foreground">
            {projectTitle}
          </h1>
          <p className="text-xs text-muted-foreground">
            {messages.length} mensagem{messages.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="h-[calc(100vh-260px)] overflow-y-auto rounded-xl border bg-card p-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-muted-foreground/60">
            Nenhuma mensagem ainda. Inicie a conversa!
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => {
              const isMe = msg.sender.id === user?.id;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`flex max-w-[75%] items-end gap-2 ${
                      isMe ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    {!isMe && (
                      <Avatar
                        name={msg.sender.name}
                        src={msg.sender.avatarUrl}
                        size="sm"
                      />
                    )}
                    <div
                      className={`rounded-2xl px-4 py-2 ${
                        isMe
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      <p className="text-sm">{msg.body}</p>
                      <p
                        className={`mt-1 text-[10px] ${
                          isMe ? "text-primary-foreground/60" : "text-muted-foreground"
                        }`}
                      >
                        {new Date(msg.createdAt).toLocaleString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Send form */}
      <form
        onSubmit={handleSend}
        className="flex gap-3 rounded-xl border bg-card p-3"
      >
        <textarea
          ref={inputRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Escreva uma mensagem..."
          rows={1}
          className="min-h-[40px] flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend(e);
            }
          }}
        />
        <Button type="submit" size="sm" variant="primary" disabled={!message.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
