// Made by Hexo
import { useEffect, useState } from "react";

/**
 * Componente que verifica se o backend está acessível
 * e exibe um alerta se houver problemas de conexão
 * (apenas no ambiente de desenvolvimento ou quando ngrok está ativo)
 */
export function ConnectionStatus() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  useEffect(() => {
    // Verifica a conexão com o backend apenas em ambientes que precisam
    // (ngrok ou desenvolvimento local)
    async function checkConnection() {
      // Se o ambiente for desenvolvimento local e não tiver ngrok, ignora
      const isDevelopment = import.meta.env.DEV;
      const hasNgrok = import.meta.env.VITE_HAS_NGROK !== "false";

      if (isDevelopment && !hasNgrok) {
        setIsConnected(true);
        return;
      }

      try {
        const response = await fetch("/api/health", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });
        setIsConnected(response.ok);
      } catch (error) {
        setIsConnected(false);
      }
    }

    checkConnection();
  }, []);

  // Não exibe alerta se não houver problemas de conexão
  if (isConnected === null || isConnected) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-destructive text-destructive-foreground">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center gap-3">
          <svg
            className="h-5 w-5 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <div className="flex-1">
            <h3 className="font-semibold">⚠️ Erro de conexão</h3>
            <p className="text-sm opacity-90">
              O servidor está indisponível. Verifique se o ngrok está rodando ou se o backend está acessível.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
