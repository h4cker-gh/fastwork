import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from "lucide-react";
import { Typewriter } from "../../../components/ui/Typewriter";
import { ButtonLink, buttonStyles } from "../../../components/ui/Button";
import { ContentContainer } from "../../../components/layout/ContentContainer";
import { useAuth } from "../../auth/AuthContext";

/** Hero with the product promise and a protected-payment example. */
export function Hero() {
  const { user } = useAuth();

  return (
    <section className="relative overflow-hidden border-b border-border/50">
      <div aria-hidden="true" className="absolute inset-0 bg-grid opacity-[0.03]" />
      <div
        aria-hidden="true"
        className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-32 top-24 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl"
      />

      <ContentContainer className="relative grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 2xl:gap-24">
        <div className="max-w-2xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50/50 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-300 shadow-sm">
            <Zap
              className="h-3.5 w-3.5 text-amber-600"
              fill="currentColor"
              strokeWidth={0}
              aria-hidden="true"
            />
            <Typewriter text="Feito para quem contrata e para quem entrega" />
          </span>

          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] 2xl:text-6xl">
            Projetos e freelancers,{" "}
            <span className="rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent">
              sem complicação.
            </span>
          </h1>

          <p className="max-w-xl text-lg leading-7 text-muted-foreground">
            Publique seu projeto, receba propostas e libere o pagamento só quando a entrega
            for aprovada. Simples para quem contrata e para quem trabalha.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink to={user ? "/painel" : "/cadastrar"} size="lg" className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700">
              {user ? "Ir para o painel" : "Criar conta grátis"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <a
              href="#como-funciona"
              className={buttonStyles({ variant: "secondary", size: "lg" })}
            >
              Ver como funciona
            </a>
          </div>

          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-amber-600" aria-hidden="true" />
            O valor fica protegido até a aprovação da entrega.
          </p>
        </div>

        <div className="relative w-full max-w-xl justify-self-end lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-amber-500/10 to-amber-600/5 blur-2xl"
          />
          <div className="relative rounded-2xl border border-amber-200 bg-card p-6 shadow-xl shadow-amber-500/5 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Projeto
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-2.5 py-1 text-xs font-medium text-white ring-1 ring-inset ring-amber-500">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Pago
              </span>
            </div>

            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Landing page para loja de cafés
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Design responsivo, cinco seções e integração com formulário de contato.
            </p>

            <dl className="mt-6 flex items-center justify-between border-t border-border pt-5">
              <div>
                <dt className="text-xs text-muted-foreground">Orçamento</dt>
                <dd className="mt-1 font-semibold tabular-nums text-foreground">R$ 2.500</dd>
              </div>
              <div className="text-right">
                <dt className="text-xs text-muted-foreground">Prazo</dt>
                <dd className="mt-1 font-semibold text-foreground">7 dias</dd>
              </div>
            </dl>

            <div className="mt-6 space-y-3 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10 p-4 ring-1 ring-inset ring-amber-200/50">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <p className="text-sm text-foreground">
                  Cliente depositou <strong>R$ 2.500</strong> em garantia
                </p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <p className="text-sm text-foreground">Freelancer enviou a entrega</p>
              </div>
              <div className="flex items-start gap-3">
                <span
                  className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-amber-600 bg-background"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-foreground">
                  Aguardando aprovação do cliente
                </p>
              </div>
            </div>
          </div>
        </div>
      </ContentContainer>
    </section>
  );
}
