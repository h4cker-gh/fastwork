import { FileCheck, FileText, Folder, FileQuestion } from "lucide-react";
import { MyProjectsSection } from "./MyProjectsSection";
import { MyContractsSection } from "./MyContractsSection";

export function MyDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <MyProjectsSection
          title="Meus Projetos"
          description="Crie projetos para encontrar freelancers e gerenciar suas tarefas."
          status="OPEN"
          icon={Folder}
        />
        <MyContractsSection
          title="Meus Contratos"
          description="Acompanhe os contratos ativos e concluídos."
          status="IN_PROGRESS"
          icon={FileCheck}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MyProjectsSection
          title="Projetos Concluídos"
          description="Veja os projetos que foram concluídos com sucesso."
          status="COMPLETED"
          icon={Folder}
        />
        <MyContractsSection
          title="Contratos Concluídos"
          description="Histórico de contratos finalizados."
          status="COMPLETED"
          icon={FileCheck}
        />
      </div>

      <MyProjectsSection
        title="Todos os Projetos"
        description="Veja todos os seus projetos em uma lista."
        status=""
        icon={FileQuestion}
      />

      <MyContractsSection
        title="Todos os Contratos"
        description="Veja todos os seus contratos em uma lista."
        status=""
        icon={FileText}
      />
    </div>
  );
}
