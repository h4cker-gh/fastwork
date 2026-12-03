const steps = [
  {
    title: "Publique",
    description: "Descreva o projeto com detalhes, defina prazo e orçamento.",
  },
  {
    title: "Contrate",
    description: "Compare propostas, perfis e avaliações para escolher o ideal.",
  },
  {
    title: "Pague com segurança",
    description: "O valor fica protegido até você aprovar a entrega final.",
  },
];

/** Three-step product refresher for new accounts. */
export function HowItWorks() {
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-foreground">Como funciona</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {steps.map((step, index) => (
          <div
            key={step.title}
            className="rounded-2xl border border-border bg-card p-6 transition-all hover:border-border-hover hover:bg-surface/30"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold tabular-nums text-primary-foreground">
              {index + 1}
            </div>
            <h3 className="mt-3 font-semibold text-foreground">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
