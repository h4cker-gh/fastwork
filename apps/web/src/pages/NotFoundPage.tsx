// Made by Hexo
import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "../components/ui/Button";
import { Logo } from "../components/ui/Logo";
import { ThemeToggle } from "../components/ui/ThemeToggle";

/** Fallback screen for unknown routes. */
export function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 text-center pb-6">
      <div aria-hidden="true" className="bg-grid bg-grid-fade absolute inset-0 opacity-60" />
      <div
        aria-hidden="true"
        className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
      />

      <ThemeToggle className="absolute right-6 top-6" />

      <div className="relative flex flex-col items-center">
        <Logo />

        <span className="mt-10 inline-flex rounded-2xl bg-brand px-4 py-1.5 font-display text-sm font-bold text-brand-foreground">
          Erro 404
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Esta página não existe.
        </h1>
        <p className="mt-3 max-w-md text-muted-foreground">
          O endereço pode estar incorreto ou a página foi movida.
        </p>

        <ButtonLink to="/" size="lg" className="mt-8">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar para o início
        </ButtonLink>
      </div>
    </div>
  );
}
