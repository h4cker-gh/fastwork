import { Send } from "lucide-react";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";

type MessageComposerProps = {
  onSend: (body: string) => Promise<void>;
  isSending: boolean;
  error?: string | null;
};

/** Sticky composer for the contract thread. */
export function MessageComposer({ onSend, isSending, error }: MessageComposerProps) {
  const [body, setBody] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  async function submit() {
    const trimmed = body.trim();

    if (!trimmed || isSending) {
      return;
    }

    try {
      await onSend(trimmed);
      setBody("");
      inputRef.current?.focus();
    } catch {
      // The parent surfaces the API error; keep the draft so nothing is lost.
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex items-end gap-2 rounded-2xl border border-border bg-card p-2">
        <label htmlFor="message-body" className="sr-only">
          Mensagem
        </label>
        <textarea
          id="message-body"
          ref={inputRef}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escreva uma mensagem... (Enter envia, Shift+Enter quebra linha)"
          rows={1}
          maxLength={5000}
          className="min-h-11 flex-1 resize-none rounded-xl bg-transparent px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button
          type="submit"
          size="sm"
          isLoading={isSending}
          disabled={!body.trim()}
          aria-label="Enviar mensagem"
          className="shrink-0"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Enviar</span>
        </Button>
      </div>
      {error && <Alert>{error}</Alert>}
    </form>
  );
}
