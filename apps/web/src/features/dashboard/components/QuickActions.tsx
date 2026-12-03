import { FolderPlus, MessageSquare, Users, type LucideIcon } from "lucide-react";
import { ButtonLink } from "../../../components/ui/Button";

const actions: Array<{
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
}> = [
  {
    icon: FolderPlus,
    title: "Publicar um projeto",
    description: "Descreva o que precisa, o prazo e o orçamento.",
    href: "/projetos/novo",
  },
  {
    icon: Users,
    title: "Explorar projetos",
    description: "Encontre trabalhos que combinam com suas habilidades.",
    href: "/projetos",
  },
  {
    icon: MessageSquare,
    title: "Conversas",
    description: "Mensagens e histórico dos seus contratos.",
    href: "/mensagens",
  },
];

/** High-intent shortcuts directly under the dashboard KPIs. */
export function QuickActions() {
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-foreground">Ações rápidas</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {actions.map((action) => (
          <ButtonLink
            key={action.href}
            to={action.href}
            variant="secondary"
            className="flex h-full w-full min-w-0 flex-col items-start gap-3 !whitespace-normal !rounded-2xl !bg-card !p-6 !text-left hover:!border-primary/30 hover:!bg-surface/50"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand ring-1 ring-inset ring-brand/20">
              <action.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-semibold text-foreground">{action.title}</span>
              <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                {action.description}
              </span>
            </span>
          </ButtonLink>
        ))}
      </div>
    </section>
  );
}
