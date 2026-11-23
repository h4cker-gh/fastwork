// Made by Hexo
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  FolderPlus,
  MessageSquare,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ButtonLink, buttonStyles } from "../components/ui/Button";
import { Logo } from "../components/ui/Logo";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { useAuth } from "../features/auth/AuthContext";

const steps = [
  {
    icon: FolderPlus,
    title: "Publique seu projeto",
    description: "Descreva o que você precisa, defina o prazo e informe quanto pretende investir.",
  },
  {
    icon: Users,
    title: "Escolha um freelancer",
    description: "Receba propostas, compare perfis e converse com quem combina com o trabalho.",
  },
  {
    icon: ShieldCheck,
    title: "Aprove e libere o pagamento",
    description: "O valor fica protegido na plataforma até você confirmar que a entrega está correta.",
  },
];

const freelancerBenefits = [
  "O valor combinado fica em garantia antes do início do trabalho",
  "Propostas e conversas organizadas em um único painel",
  "Receba assim que a entrega for aprovada pelo cliente",
];

const stats = [
  { value: "10k+", label: "Projetos entregues" },
  { value: "5k+", label: "Freelancers ativos" },
  { value: "98%", label: "Satisfação" },
];

/** Public landing page that explains the Fastwork flow. */
export function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo to="/" />

          <nav className="hidden items-center gap-6 md:flex" aria-label="Navegação da página">
            <a
              href="#como-funciona"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Como funciona
            </a>
            <a
              href="#para-freelancers"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Para freelancers
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {user ? (
              <ButtonLink to="/painel" size="sm">
                Painel
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            ) : (
              <>
                <ButtonLink
                  to="/entrar"
                  variant="ghost"
                  size="sm"
                  className="max-sm:hidden"
                >
                  Entrar
                </ButtonLink>
                <ButtonLink to="/cadastrar" size="sm">
                  Criar conta
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border/50">
          {/* Background effects */}
          <div aria-hidden="true" className="absolute inset-0 bg-grid opacity-[0.03]" />
          <div
            aria-hidden="true"
            className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -right-32 top-24 h-80 w-80 rounded-full bg-accent/10 blur-3xl"
          />

          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm">
                <Zap
                  className="h-3.5 w-3.5 text-primary"
                  fill="currentColor"
                  strokeWidth={0}
                  aria-hidden="true"
                />
                Feito para quem contrata e para quem entrega
              </span>

              <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem]">
                Projetos e freelancers,{" "}
                <span className="rounded-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  sem complicação.
                </span>
              </h1>

              <p className="max-w-xl text-lg leading-7 text-muted-foreground">
                Publique seu projeto, receba propostas e libere o pagamento só quando a entrega
                for aprovada. Simples para quem contrata e para quem trabalha.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <ButtonLink to={user ? "/painel" : "/cadastrar"} size="lg">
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
                <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
                O valor fica protegido até a aprovação da entrega.
              </p>
            </div>

            {/* Hero visual card */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-[2rem] bg-primary/5 blur-2xl"
              />
              <div className="relative rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Projeto
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success ring-1 ring-inset ring-success/20">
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

                <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
                  <div>
                    <p className="text-xs text-muted-foreground">Orçamento</p>
                    <p className="mt-1 font-semibold text-foreground">R$ 2.500</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Prazo</p>
                    <p className="mt-1 font-semibold text-foreground">7 dias</p>
                  </div>
                </div>

                <div className="mt-6 space-y-3 rounded-xl bg-surface p-4 ring-1 ring-inset ring-border">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <p className="text-sm text-foreground">
                      Cliente depositou <strong>R$ 2.500</strong> em garantia
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <p className="text-sm text-foreground">Freelancer enviou a entrega</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-primary bg-background"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-medium text-foreground">
                      Aguardando aprovação do cliente
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats bar */}
        <section className="border-b border-border/50 bg-card">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-foreground sm:text-4xl">{stat.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="como-funciona" className="border-b border-border/50 bg-card/50 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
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
              {steps.map((step, index) => (
                <article
                  key={step.title}
                  className="group rounded-2xl border border-border bg-background p-6 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
                >
                  <div className="flex items-center gap-4">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-xs font-bold text-background">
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
          </div>
        </section>

        {/* Freelancer benefits */}
        <section id="para-freelancers" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-slate-900 to-slate-800 px-6 py-12 sm:px-12 sm:py-16">
              {/* Background effects */}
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
                <div className="space-y-4">
                  <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                    Para freelancers
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    Seu trabalho merece pagamento garantido.
                  </h2>
                  <p className="text-muted-foreground">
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
                      className="flex items-start gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm text-muted-foreground ring-1 ring-inset ring-white/10"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Features grid */}
        <section className="border-t border-border/50 bg-card/50 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Tudo que você precisa
              </h2>
              <p className="mt-3 text-muted-foreground">
                Ferramentas simples para gerenciar seus projetos de ponta a ponta.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: DollarSign, title: "Pagamento protegido", desc: "Seu dinheiro fica em garantia até a entrega ser aprovada." },
                { icon: MessageSquare, title: "Chat integrado", desc: "Converse com freelancers ou clientes direto pela plataforma." },
                { icon: FileText, title: "Propostas claras", desc: "Compare propostas e escolha o melhor profissional." },
                { icon: Clock, title: "Prazos definidos", desc: "Acompanhe o progresso e as entregas no prazo combinado." },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-border bg-background p-6 transition-all hover:border-primary/30 hover:shadow-md hover:shadow-primary/5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <feature.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-semibold text-foreground">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-background py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Fastwork. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#como-funciona" className="transition-colors hover:text-foreground">
              Como funciona
            </a>
            <Link to={user ? "/painel" : "/entrar"} className="transition-colors hover:text-foreground">
              {user ? "Painel" : "Entrar"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
