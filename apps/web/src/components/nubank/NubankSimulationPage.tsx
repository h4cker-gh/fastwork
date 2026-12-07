import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { NubankLogo } from "./NubankLogo";

type Account = {
  id: string;
  name: string;
  balance: number;
  accountNumber: string;
};

const MOCK_ACCOUNTS: Account[] = [
  {
    id: "acc_001",
    name: "Conta Fastwork",
    balance: 0,
    accountNumber: "123456-7",
  },
];

export function NubankSimulationPage() {
  const navigate = useNavigate();
  const [selectedAccount] = useState<Account>(MOCK_ACCOUNTS[0]);
  const [amount, setAmount] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleTransfer = () => {
    const value = parseFloat(amount);
    if (!value || value <= 0) {
      toast.warning("Digite um valor válido");
      return;
    }

    setIsTransferring(true);

    // Simula tempo de processamento
    setTimeout(() => {
      setIsTransferring(false);
      setShowSuccess(true);

      toast.success("Depósito realizado com sucesso!");

      // Redireciona para a carteira após 2 segundos
      setTimeout(() => {
        navigate("/carteira");
      }, 2000);
    }, 1500);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value / 100);
  };

  if (showSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <svg
              className="h-10 w-10 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="mb-2 text-2xl font-bold text-slate-900">
            Depósito realizado!
          </h2>
          <p className="mb-6 text-slate-600">
            O valor foi transferido para a sua conta Fastwork.
          </p>
          <p className="text-sm text-slate-500">Redirecionando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Header */}
      <div className="sticky top-0 z-50 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div className="flex items-center gap-3">
            <NubankLogo className="h-8 w-8 text-[#9334E6]" />
            <span className="text-xl font-bold text-slate-800">Nubank</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm font-medium text-slate-600">
              {formatCurrency(selectedAccount.balance)}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8">
        {/* Account Header */}
        <div className="mb-8 rounded-3xl bg-[#9334E6] p-8 text-white shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium opacity-90">Saldo disponível</h2>
              <p className="text-4xl font-bold tracking-tight">
                {formatCurrency(selectedAccount.balance)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-75">Conta</p>
              <p className="text-xl font-medium">{selectedAccount.accountNumber}</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 grid grid-cols-2 gap-4">
            <button className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white/10 py-6 transition-colors hover:bg-white/20">
              <svg
                className="h-10 w-10"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              <span className="font-medium">Pagar</span>
            </button>
            <button className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white/10 py-6 transition-colors hover:bg-white/20">
              <svg
                className="h-10 w-10"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="font-medium">Transferir</span>
            </button>
          </div>
        </div>

        {/* Transfer Section */}
        <div className="rounded-3xl bg-white p-8 shadow-lg">
          <h3 className="mb-6 text-2xl font-bold text-slate-900">
            Transferir para Fastwork
          </h3>

          <div className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Valor (R$)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                  R$
                </span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0,00"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 py-4 pl-12 pr-4 text-2xl font-bold text-slate-900 focus:border-[#9334E6] focus:outline-none focus:ring-1 focus:ring-[#9334E6]"
                />
              </div>
              <p className="mt-2 text-sm text-slate-500">
                Valor máximo: {formatCurrency(selectedAccount.balance)}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Descrição
              </label>
              <input
                type="text"
                defaultValue="Depósito para Fastwork"
                readOnly
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-4 px-4 text-slate-700 focus:border-[#9334E6] focus:outline-none focus:ring-1 focus:ring-[#9334E6]"
              />
            </div>

            {/* Summary */}
            <div className="rounded-2xl bg-slate-50 p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-slate-600">Taxa</span>
                <span className="text-sm font-medium text-slate-900">R$ 0,00</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                <span className="text-lg font-semibold text-slate-900">Total</span>
                <span className="text-lg font-bold text-slate-900">
                  {amount ? formatCurrency(parseFloat(amount) * 100) : "R$ 0,00"}
                </span>
              </div>
            </div>

            <button
              onClick={handleTransfer}
              disabled={isTransferring}
              className="w-full rounded-xl bg-[#9334E6] py-5 text-lg font-bold text-white shadow-lg transition-all hover:bg-[#802bc4] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isTransferring ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="h-5 w-5 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Processando...
                </span>
              ) : (
                "Confirmar transferência"
              )}
            </button>

            <p className="text-center text-xs text-slate-500">
              Ao continuar, você concorda com os termos de uso do Nubank e do
              Fastwork
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
