import { Link } from "react-router-dom";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  Shield,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Logo } from "../components/ui/Logo";
import { cn } from "../lib/cn";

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

const stats = [
  { value: "10k+", label: "Projetos entregues" },
  { value: "5k+", label: "Freelancers ativos" },
  { value: "98%", label: "Satisfação" },
  { value: "R$2M+", label: "Pagamentos realizados" },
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

export function SobreNosPage() {
  return (
    <div className="overflow-hidden">
      {/* Hero section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-primary/5">
        <div className="mx-auto max-w-6xl px-6 py-20 text-center">
          <div className="mb-6">
            <Logo to="/painel" label="Ir para o painel" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Conectamos{" "}
            <span className="text-primary">talentos</span> a{" "}
            <span className="text-primary">oportunidades</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            O Fastwork é a plataforma brasileira de freelancers que une quem precisa de
            soluções criativas a profissionais qualificados. Segurança, simplicidade e
            resultados.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link to="/projetos">
              <Button variant="primary">Ver projetos</Button>
            </Link>
            <Link to="/cadastrar">
              <Button variant="secondary">Cadastre-se grátis</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-card">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 py-12 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl font-extrabold text-primary">{stat.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Por que escolher o Fastwork?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Construímos a plataforma que queríamos usar: transparente, segura e
            eficiente.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border bg-card p-6 transition-colors hover:border-border-hover"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-card">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Como funciona
            </h2>
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-4">
            {[
              { step: "1", title: "Publique", desc: "Descreva seu projeto e defina o orçamento." },
              { step: "2", title: "Escolha", desc: "Compare propostas e Avalie a reputação dos freelancers." },
              { step: "3", title: "Trabalhe", desc: "Colabore em tempo real com chat e entregas seguras." },
              { step: "4", title: "Aprove", desc: "Aprova a entrega e libera o pagamento automaticamente." },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            O que dizem sobre nós
          </h2>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="rounded-2xl border bg-card p-6">
              <div className="mb-3 flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "h-4 w-4",
                      i < t.rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground/30",
                    )}
                  />
                ))}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground italic">
                &ldquo;{t.text}&rdquo;
              </p>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary to-primary/80">
        <div className="mx-auto max-w-6xl px-6 py-16 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-primary-foreground">
            Pronto para começar?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-primary-foreground/80">
            Junte-se a milhares de profissionais que já encontram projetos no
            Fastwork.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link to="/cadastrar">
              <Button variant="secondary">Criar conta grátis</Button>
            </Link>
            <Link to="/projetos">
              <Button variant="secondary">Explorar projetos</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
