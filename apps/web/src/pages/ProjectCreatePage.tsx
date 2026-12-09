import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/ui/PageHeader";
import { ProjectForm } from "../features/projects/components/ProjectForm";

const checklist = [
  "Descreva o escopo com o máximo de detalhes possível.",
  "Informe um orçamento realista para o tamanho do trabalho.",
  "Defina um prazo que permita revisões de qualidade.",
  "O valor fica protegido até você aprovar a entrega.",
];

/** Project publication page with the form and a practical checklist. */
export function ProjectCreatePage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        title="Criar projeto"
        description="Publique um novo projeto e receba propostas de freelancers."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <ProjectForm
          onCreated={(projectId) => {
            navigate(`/projetos/${projectId}`);
          }}
        />

        <aside className="space-y-4">
          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-primary">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-semibold text-foreground">Pagamento protegido</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              O valor combinado fica em garantia na plataforma e só é liberado quando você
              aprovar a entrega.
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-semibold text-foreground">Antes de publicar</h2>
            <ul className="mt-3 space-y-3">
              {checklist.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
