import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ButtonLink } from "../../../components/ui/Button";
import { ContentContainer } from "../../../components/layout/ContentContainer";
import { useAuth } from "../../auth/AuthContext";
import { freelancerBenefits } from "../data";

/** Dark brand panel aimed at freelancers. */
export function FreelancerBenefits() {
  const { user } = useAuth();

  return (
    <section id="para-freelancers" className="py-16 sm:py-20">
      <ContentContainer>
        <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-ink to-[#162235] px-6 py-12 sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="bg-grid bg-grid-fade absolute inset-0 opacity-[0.04]"
          />
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-accent/10 blur-3xl"
          />

          <div className="relative grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="max-w-xl space-y-4">
              <p className="text-sm font-semibold uppercase tracking-widest text-brand">
                Para freelancers
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-ink-foreground sm:text-4xl">
                Seu trabalho merece pagamento garantido.
              </h2>
              <p className="text-ink-foreground/65">
                Encontre projetos, envie propostas e acompanhe cada etapa em um painel simples
                e direto.
              </p>
              <ButtonLink
                to={user ? "/painel" : "/cadastrar"}
                variant="brand"
                size="lg"
                className="mt-4"
              >
                Quero trabalhar pelo Fastwork
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>

            <ul className="space-y-4">
              {freelancerBenefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-3 rounded-xl bg-card/5 px-4 py-3 text-sm text-ink-foreground/75 ring-1 ring-inset ring-card/10"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ContentContainer>
    </section>
  );
}
