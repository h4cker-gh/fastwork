import { ContentContainer } from "../../../components/layout/ContentContainer";
import { landingSteps } from "../data";

/** Three-step explanation of the protected-payment flow. */
export function HowItWorks() {
  return (
    <section id="como-funciona" className="border-b border-border/50 bg-card/50 py-16 sm:py-20">
      <ContentContainer>
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Como funciona
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Três passos entre a ideia e a entrega.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Tudo acontece em um só lugar, com o pagamento protegido em cada etapa.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {landingSteps.map((step, index) => (
            <article
              key={step.title}
              className="group rounded-2xl border border-border bg-background p-6 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="flex items-center gap-4">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-xs font-bold tabular-nums text-primary-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20 transition-colors group-hover:bg-primary/20">
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <h3 className="mt-4 font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
            </article>
          ))}
        </div>
      </ContentContainer>
    </section>
  );
}
