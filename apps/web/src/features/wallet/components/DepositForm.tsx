import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowDownLeft } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { PercentageLoader } from "../../../components/ui/PercentageLoader";
import { ApiError, apiRequest } from "../../../lib/api";
import { formatCents } from "../../../lib/formatters";

/** Deposit form with simulated progress while the API confirms. */
export function DepositForm() {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [progress, setProgress] = useState<number | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function clearProgress() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setProgress(undefined);
  }

  const deposit = useMutation({
    mutationFn: (amountCents: number) =>
      apiRequest<{ balanceCents: number }>("/wallet/deposit", {
        method: "POST",
        body: { amountCents },
      }),
    onMutate: () => {
      setError(null);
      setSuccess(null);
      setProgress(0);
      intervalRef.current = setInterval(() => {
        setProgress((current) => {
          if (current === undefined || current >= 90) {
            return current;
          }
          return current + 15;
        });
      }, 300);
    },
    onSuccess: (result) => {
      setAmount("");
      setSuccess(`Depósito confirmado. Novo saldo: ${formatCents(result.balanceCents)}.`);
      void queryClient.invalidateQueries({ queryKey: ["wallet", "balance"] });
    },
    onError: (mutationError) => {
      setError(
        mutationError instanceof ApiError
          ? mutationError.message
          : "Não foi possível concluir o depósito.",
      );
    },
    onSettled: clearProgress,
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reais = Number.parseFloat(amount.replace(",", "."));
    const amountCents = Math.round(reais * 100);

    if (!Number.isFinite(amountCents) || amountCents < 100) {
      setError("O depósito deve ser de pelo menos R$ 1,00.");
      return;
    }

    setError(null);
    deposit.mutate(amountCents);
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <ArrowDownLeft className="h-5 w-5 text-success" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-foreground">Depositar</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Adicione saldo para pagar contratos com proteção da plataforma.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <Input
          label="Valor do depósito (R$)"
          type="number"
          min={1}
          step="0.01"
          placeholder="Ex: 500,00"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value);
            setError(null);
          }}
          error={error ?? undefined}
          disabled={deposit.isPending}
        />

        <Button type="submit" isLoading={deposit.isPending} className="w-full sm:w-auto">
          Depositar
        </Button>

        {deposit.isPending && progress !== undefined && (
          <PercentageLoader
            percentage={progress}
            variant="brand"
            showLabel
            label={progress >= 90 ? "Finalizando…" : `Processando… ${progress}%`}
          />
        )}

        {success && <Alert variant="success">{success}</Alert>}
      </form>
    </section>
  );
}
