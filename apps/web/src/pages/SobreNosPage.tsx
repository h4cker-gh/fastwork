import {
  Clock,
  DollarSign,
  Shield,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { ButtonLink } from "../components/ui/Button";

const features = [
  {
    icon: Shield,
    title: "Pagamento seguro",
    description: "Seu dinheiro fica retido até você aprovar a entrega do projeto.",
  },
  {
    icon: Zap,
    title: "Profissionais qualificados",
    description: "Freelancers verificados com avaliações reais de clientes anteriores.",
  },
  {
    icon: Clock,
    title: "Prazos garantidos",
    description: "Cada projeto tem um prazo claro e o freelancer é cobrado por cumprimento.",
  },
  {
    icon: DollarSign,
    title: "Sem taxas escondidas",
    description: "Você sabe exatamente quanto vai pagar antes de iniciar o projeto.",
  },
  {
    icon: Users,
    title: "Suporte dedicado",
    description: "Nossa equipe está pronta para ajudar em qualquer situação.",
  },
  {
    icon: Star,
    title: "Garantia de satisfação",
    description: "Se não ficar satisfeito, solicitamos revisões sem custo adicional.",
  },
];

const stats: { value: string; label: string }[] = [];

const steps = [
  { step: "01", title: "Publique", desc: "Descreva seu projeto e defina o orçamento." },
  { step: "02", title: "Escolha", desc: "Compare propostas e avalie a reputação dos freelancers." },
  { step: "03", title: "Trabalhe", desc: "Colabore em tempo real com chat e entregas seguras." },
  { step: "04", title: "Aprove", desc: "Aprove a entrega e libere o pagamento automaticamente." },
];

const testimonials = [
  {
    name: "Maria Santos",
    role: "Empreendedora",
    text: "Encontrei desenvolvedores incríveis para meu e-commerce. O processo é simples e seguro!",
    rating: 5,
  },
  {
    name: "Carlos Oliveira",
    role: "Designer freelancer",
    text: "A plataforma me conectou com clientes que valorizam meu trabalho. Recomendo!",
    rating: 5,
  },
  {
    name: "Ana Ferreira",
    role: "Gerente de marketing",
    text: "Já contratei mais de 20 freelancers aqui. A garantia de pagamento me dá tranquilidade.",
    rating: 4,
  },
];

/** Public about page explaining the Fastwork promise and flow. */
export function SobreNosPage() {
  return (
    <div className="space-y-16 py-4 sm:space-y-20">
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-background to-brand/10 px-6 py-14 text-center sm:px-10 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brand/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Sobre o Fastwork
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Conectamos <span className="text-primary">talentos</span> a{" "}
            <span className="text-primary">oportunidades</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            O Fastwork é a plataforma brasileira de freelancers que une quem precisa de
            soluções criativas a profissionais qualificados. Segurança, simplicidade e
            resultados.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink to="/projetos" size="lg">
              Ver projetos
            </ButtonLink>
            <ButtonLink to="/cadastrar" size="lg" variant="secondary">
              Cadastre-se grátis
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-6 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:grid-cols-4">
        {stats.length > 0 ? stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-3xl font-extrabold tabular-nums text-primary">{stat.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        )) : (
          <div className="col-span-2 text-center text-muted-foreground lg:col-span-4">
            <p>A plataforma que conecta talentos a oportunidades.</p>
          </div>
        )}
      </section>

      <section>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Por que escolher o Fastwork?
          </h2>
          <p className="mt-3 text-muted-foreground">
            Construímos a plataforma que queríamos usar: transparente, segura e eficiente.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-border-hover"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <feature.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card px-6 py-12 sm:px-10 sm:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Como funciona</h2>
          <p className="mt-3 text-muted-foreground">
            Quatro passos entre a ideia e o pagamento liberado.
          </p>
        </div>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item) => (
            <div key={item.step} className="text-center">
              <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-sm font-bold tabular-nums text-primary-foreground">
                {item.step}
              </span>
              <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            O que dizem sobre nós
          </h2>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <article
              key={testimonial.name}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <div
                className="mb-3 flex items-center gap-0.5"
                role="img"
                aria-label={`${testimonial.rating} de 5 estrelas`}
              >
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    aria-hidden="true"
                    className={
                      index < testimonial.rating
                        ? "h-4 w-4 fill-brand text-brand"
                        : "h-4 w-4 text-muted-foreground/30"
                    }
                  />
                ))}
              </div>
              <p className="text-sm leading-6 text-muted-foreground">
                &ldquo;{testimonial.text}&rdquo;
              </p>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand-soft-foreground">
                  {testimonial.name.charAt(0)}
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-gradient-to-r from-primary to-primary-hover px-6 py-12 text-center sm:px-10 sm:py-16">
        <h2 className="text-3xl font-bold tracking-tight text-primary-foreground">
          Pronto para começar?
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-primary-foreground/80">
          Junte-se a milhares de profissionais que já encontram projetos no Fastwork.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink to="/cadastrar" size="lg" variant="brand">
            Criar conta grátis
          </ButtonLink>
          <ButtonLink to="/projetos" size="lg" variant="secondary">
            Explorar projetos
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
