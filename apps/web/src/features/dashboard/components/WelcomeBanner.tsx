import { Zap } from "lucide-react";

type WelcomeBannerProps = {
  firstName: string;
};

/** Signed-in hero that anchors the dashboard. */
export function WelcomeBanner({ firstName }: WelcomeBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-64 w-64 rounded-full bg-brand/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative px-5 py-6 sm:px-6 lg:px-8 lg:py-8">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-link">
          <Zap className="h-3 w-3" aria-hidden="true" />
          Painel
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Olá, {firstName}.
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          Acompanhe seus projetos, propostas e contratos. Tudo em um só lugar.
        </p>
      </div>
    </section>
  );
}
