import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Textarea } from "../../../components/ui/Textarea";
import { ApiError, apiRequest } from "../../../lib/api";

type ProposalErrors = Partial<Record<"priceCents" | "message" | "estimatedDays", string>>;

type ProposalFormProps = {
  projectId: string;
  onSubmitted: () => void;
};

/** Proposal form used by freelancers on an open project. */
export function ProposalForm({ projectId, onSubmitted }: ProposalFormProps) {
  const [price, setPrice] = useState("");
  const [days, setDays] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ProposalErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const createProposal = useMutation({
    mutationFn: async (input: {
      priceCents: number;
      message: string;
      estimatedDays: number;
    }) => {
      await apiRequest<{ proposal: { id: string } }>(`/proposals/project/${projectId}`, {
        method: "POST",
        body: input,
      });
    },
    onSuccess: onSubmitted,
    onError: (error) => {
      if (error instanceof ApiError) {
        setFormError(error.message);
        setErrors((error.fields as ProposalErrors | undefined) ?? {});
      } else {
        setFormError("Não foi possível enviar a proposta.");
      }
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const priceCents = Math.round(Number.parseFloat(price.replace(",", ".")) * 100);
    const estimatedDays = Number.parseInt(days, 10);
    const nextErrors: ProposalErrors = {};

    if (!Number.isFinite(priceCents) || priceCents < 100) {
      nextErrors.priceCents = "Informe um valor válido (mínimo R$ 1,00).";
    }
    if (!Number.isFinite(estimatedDays) || estimatedDays < 1) {
      nextErrors.estimatedDays = "Informe um prazo válido (mínimo 1 dia).";
    }
    if (message.trim().length < 20) {
      nextErrors.message = "A mensagem deve ter pelo menos 20 caracteres.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    createProposal.mutate({
      priceCents,
      message: message.trim(),
      estimatedDays,
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Seu valor (R$)"
          type="number"
          min={1}
          step="0.01"
          placeholder="Ex: 2500"
          value={price}
          onChange={(event) => {
            setPrice(event.target.value);
            setErrors((current) => ({ ...current, priceCents: undefined }));
          }}
          error={errors.priceCents}
        />
        <Input
          label="Prazo estimado (dias)"
          type="number"
          min={1}
          placeholder="Ex: 7"
          value={days}
          onChange={(event) => {
            setDays(event.target.value);
            setErrors((current) => ({ ...current, estimatedDays: undefined }));
          }}
          error={errors.estimatedDays}
        />
      </div>

      <Textarea
        label="Mensagem para o cliente"
        placeholder="Descreva como você vai resolver o projeto..."
        rows={5}
        value={message}
        onChange={(event) => {
          setMessage(event.target.value);
          setErrors((current) => ({ ...current, message: undefined }));
        }}
        error={errors.message}
        hint={`${message.length}/3000 caracteres`}
        maxLength={3000}
      />

      {formError && <Alert>{formError}</Alert>}

      <Button type="submit" isLoading={createProposal.isPending} className="w-full sm:w-auto">
        Enviar proposta
      </Button>
    </form>
  );
}
