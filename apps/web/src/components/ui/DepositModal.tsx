// Made by Hexo
import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "./Button";
import { PaymentMethodSelector } from "./PaymentMethodSelector";
import { cn } from "../../lib/cn";

type DepositModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (method: string, amountCents: number) => void;
  isLoading?: boolean;
  error?: string;
};

/**
 * Modal for adding funds to the user wallet.
 * Supports PIX, Cartão de crédito, and PicPay payment methods.
 * Amount is entered in Reais and converted to cents before submission.
 */
export function DepositModal({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  error,
}: DepositModalProps) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("pix");

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setAmount("");
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = () => {
    const reais = parseFloat(amount.replace(",", "."));
    if (isNaN(reais) || reais <= 0) return;

    const amountCents = Math.round(reais * 100);
    onSubmit(method, amountCents);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleOpenChange(false);
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="deposit-modal-title"
    >
      <div className="w-full max-w-md animate-[toast-in_0.2s_ease-out] rounded-2xl border-border bg-card p-6 shadow-xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <h2
            id="deposit-modal-title"
            className="text-lg font-display font-semibold text-foreground"
          >
            Adicionar saldo
          </h2>
          <button
            onClick={() => handleOpenChange(false)}
            className="rounded-lg p-1.5 text-muted-foreground/60 hover:text-foreground transition-colors"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Simulation warning */}
        <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-warning/10 p-3 text-xs leading-relaxed text-warning ring-1 ring-inset ring-warning/20">
          <AlertTriangle className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Ambiente de simulação — nenhum valor real será cobrado.
          </span>
        </div>

        {/* Payment method selector */}
        <label className="mb-2 block text-sm font-medium text-foreground">
          Método de pagamento
        </label>
        <PaymentMethodSelector
          selected={method}
          onChange={setMethod}
          className="mb-5"
        />

        {/* Amount input */}
        <div className="mb-5">
          <label
            htmlFor="deposit-amount"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Valor (R$)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-muted-foreground">
              R$
            </span>
            <input
              id="deposit-amount"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-11 w-full rounded-xl border-border bg-card pl-11 pr-4 text-sm text-foreground ring-1 ring-inset ring-border placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
            />
          </div>
        </div>

        {/* Error message */}
        {error && (
          <p className="mb-4 text-xs font-medium text-danger" role="alert">
            {error}
          </p>
        )}

        {/* Submit */}
        <Button
          variant="primary"
          size="lg"
          onClick={handleSubmit}
          isLoading={isLoading}
          disabled={!amount || parseFloat(amount.replace(",", ".")) <= 0 || isLoading}
          className="w-full"
        >
          Continuar
        </Button>
      </div>
    </div>
  );
}
