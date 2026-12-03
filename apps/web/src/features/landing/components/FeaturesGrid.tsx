import { ContentContainer } from "../../../components/layout/ContentContainer";
import { landingFeatures } from "../data";

/** Four product capabilities that close the landing page. */
export function FeaturesGrid() {
  return (
    <section className="border-t border-border/50 bg-card/50 py-16 sm:py-20">
      <ContentContainer>
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Tudo que você precisa
          </h2>
          <p className="mt-3 text-muted-foreground">
            Ferramentas simples para gerenciar seus projetos de ponta a ponta.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {landingFeatures.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-border bg-background p-6 transition-all hover:border-primary/30 hover:shadow-md hover:shadow-primary/5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <feature.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-semibold text-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </ContentContainer>
    </section>
  );
}
