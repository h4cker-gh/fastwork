// Made by Hexo
import { Loader2 } from "lucide-react";

/** Full-page loading state shown while the session is restored. */
export function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Loader2 className="h-7 w-7 animate-spin text-link" aria-hidden="true" />
      <span className="sr-only">Carregando...</span>
    </div>
  );
}
