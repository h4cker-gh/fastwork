// Made by Hexo
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, QrCode, Zap, ArrowRight } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { PageHeader } from "../components/ui/PageHeader";
import { apiRequest } from "../lib/api";
import { useAuth } from "./../features/auth/AuthContext";

interface PixData {
  pixKey: string;
}

export function PixPage() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [pixKey, setPixKey] = useState("");
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { data } = useQuery({
    queryKey: ["pix-data"],
    queryFn: async (): Promise<PixData> => {
      const res = await apiRequest<PixData>("/pix/data");
      return res;
    },
  });

  const depositMutation = useMutation({
    mutationFn: async (data: { amount: number; pixKey: string }) => {
      await apiRequest("/pix/deposit", {
        method: "POST",
        body: data,
      });
    },
    onSuccess: () => {
      toast.success("Depósito realizado com sucesso!");
      setAmount("");
      setPixKey("");
      setIsLoading(false);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Erro ao realizar depósito");
      setIsLoading(false);
    },
  });

  const handleDeposit = () => {
    if (!amount || !pixKey) {
      toast.warning("Preencha todos os campos");
      return;
    }
    if (Number(amount) <= 0) {
      toast.warning("O valor deve ser maior que zero");
      return;
    }
    setIsLoading(true);
    depositMutation.mutate({ amount: Number(amount) * 100, pixKey });
  };

  const handleCopy = () => {
    if (data?.pixKey) {
      navigator.clipboard.writeText(data.pixKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Chave PIX copiada!");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 p-2">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold tracking-tight text-foreground sm:text-3xl">
                PIX - Fastwork
              </h1>
              <p className="text-sm text-muted-foreground sm:text-base">
                Faça depósitos para sua conta Fastwork
              </p>
            </div>
          </div>
        }
      />

      {/* Nubank Simulation Button */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 to-purple-800 p-8 text-white shadow-xl">
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-white/10 to-transparent" />
        <div className="relative z-10 flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="mb-2 text-2xl font-bold">Depósito Simulado</h2>
            <p className="text-purple-100">
              Simule o depósito usando o Nubank com dinheiro falso
            </p>
          </div>
          <a
            href="/nubank"
            className="group flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-purple-700 transition-all hover:bg-purple-50 hover:shadow-lg hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
          >
            <Zap className="h-5 w-5" />
            <span>Depositar no Nubank</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <QrCode className="h-5 w-5" />
              Sua Chave PIX
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Input
                label="Chave PIX (CPF/CNPJ)"
                value={data?.pixKey || ""}
                readOnly
                placeholder="000.000.000-00"
              />
              <p className="text-xs text-muted-foreground">
                Use esta chave para fazer depósitos em sua conta Fastwork
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={handleCopy}
                disabled={!data?.pixKey}
                className="bg-amber-500 hover:bg-amber-600"
              >
                {copied ? <Zap className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copiada!" : "Copiar"}
              </Button>
            </div>

            <div className="rounded-lg bg-amber-50 p-4 dark:bg-amber-900/20">
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                Como fazer o depósito:
              </p>
              <ol className="mt-2 list-decimal pl-5 text-xs text-muted-foreground">
                <li>Acesse o aplicativo do seu banco</li>
                <li>Selecione a opção "PIX" ou "Pagar"</li>
                <li>Escolha "Copiar Chave PIX" ou Cole a chave acima</li>
                <li>Confirme o valor e finalize o pagamento</li>
              </ol>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <Zap className="h-5 w-5" />
              Realizar Depósito
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Valor do depósito (R$)"
              type="number"
              min="1"
              step="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ex: 100"
            />

            <Input
              label="Sua Chave PIX (do seu banco)"
              value={pixKey}
              onChange={(e) => setPixKey(e.target.value)}
              placeholder="000.000.000-00 ou seu@email.com"
            />

            <div className="rounded-lg bg-amber-50 p-4 dark:bg-amber-900/20">
              <div className="flex items-start gap-2">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p>
                    <strong>O que acontece após o depósito?</strong>
                  </p>
                  <ul className="list-disc pl-3">
                    <li>O valor é adicionado à sua carteira Fastwork</li>
                    <li>Pode ser usado para pagar projetos</li>
                    <li>Só é liberado ao contratante após aprovação</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button
              type="button"
              onClick={handleDeposit}
              isLoading={isLoading}
              disabled={!amount || !pixKey}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
            >
              <Zap className="mr-2 h-4 w-4" />
              Realizar Depósito
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default PixPage;
