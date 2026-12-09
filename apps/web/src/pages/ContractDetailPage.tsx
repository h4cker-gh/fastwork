import type { ContractDetail } from "@fastwork/shared";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileQuestion, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { DetailSkeleton } from "../components/ui/DetailSkeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { useAuth } from "../features/auth/AuthContext";
import { ContractActionPanel } from "../features/contracts/components/ContractActionPanel";
import { ContractDetailHeader } from "../features/contracts/components/ContractDetailHeader";
import { ContractReviewSection } from "../features/contracts/components/ContractReviewSection";
import { ReportButton } from "../features/reporting/components/ReportButton";
import { apiRequest } from "../lib/api";
import { formatCents, formatDate } from "../lib/formatters";

/** Contract detail with role-aware actions, proposal data and reviews. */
export function ContractDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: contract, isLoading, error, refetch } = useQuery({
    queryKey: ["contract", id],
    queryFn: async () => {
      const response = await apiRequest<{ contract: ContractDetail }>(`/contracts/${id}`);
      return response.contract;
    },
    enabled: Boolean(id),
  });

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (error || !contract) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Contrato não encontrado"
        description={
          error instanceof Error
            ? error.message
            : "O endereço pode estar incorreto ou você não tem acesso a este contrato."
        }
        action={
          <Button size="sm" variant="secondary" onClick={() => void refetch()}>
            Tentar novamente
          </Button>
        }
      />
    );
  }

  const isClient = user?.id === contract.client.id;
  const isFreelancer = user?.id === contract.freelancer.id;
  const partner = isClient ? contract.freelancer : contract.client;

  function handleUpdated() {
    void queryClient.invalidateQueries({ queryKey: ["contract", id] });
    void queryClient.invalidateQueries({ queryKey: ["contracts"] });
    void queryClient.invalidateQueries({ queryKey: ["contract-review", id] });
  }

  return (
    <div className="space-y-6 pb-6">
      <ContractDetailHeader contract={contract} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-foreground">Escopo do projeto</h2>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
              {contract.projectDescription}
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-foreground">Proposta aceita</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-muted-foreground">Valor</dt>
                <dd className="mt-0.5 font-semibold tabular-nums text-foreground">
                  {formatCents(contract.proposal.priceCents)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Prazo estimado</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {contract.proposal.estimatedDays} dias
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Aceita em</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {formatDate(contract.createdAt)}
                </dd>
              </div>
            </dl>
            <p className="mt-4 whitespace-pre-wrap break-words border-t border-border pt-4 text-sm leading-6 text-muted-foreground">
              {contract.proposal.message}
            </p>
          </section>

          {contract.status === "COMPLETED" && (
            <ContractReviewSection
              contractId={contract.id}
              currentUserId={user?.id}
              canWrite={Boolean(isClient || isFreelancer)}
              partnerName={partner.name}
            />
          )}
        </div>

        <aside className="space-y-4">
          <div className="flex justify-end">
            <ReportButton type="contract" id={contract.id} variant="ghost" size="sm" />
          </div>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Partes
            </h2>
            <ul className="mt-4 space-y-4">
              {[
                { role: "Cliente", person: contract.client },
                { role: "Freelancer", person: contract.freelancer },
              ].map(({ role, person }) => (
                <li key={role} className="flex items-center gap-3">
                  <Link to={`/perfil/${person.id}`} className="flex items-center gap-3">
                    <Avatar name={person.name} src={person.avatarUrl} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{person.name}</p>
                      <p className="text-xs text-muted-foreground">{role}</p>
                    </div>
                    <UserRound className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <ContractActionPanel
            contract={contract}
            isClient={Boolean(isClient)}
            isFreelancer={Boolean(isFreelancer)}
            isAdmin={user?.role === "ADMIN"}
            onUpdated={handleUpdated}
          />

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Datas
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Criado em</dt>
                <dd className="font-medium text-foreground">{formatDate(contract.createdAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Prazo</dt>
                <dd className="font-medium text-foreground">{formatDate(contract.deadline)}</dd>
              </div>
              {contract.deliveredAt && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Entregue em</dt>
                  <dd className="font-medium text-foreground">
                    {formatDate(contract.deliveredAt)}
                  </dd>
                </div>
              )}
              {contract.autoApproveAt && contract.status === "DELIVERED" && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Aprovação automática</dt>
                  <dd className="font-medium text-foreground">
                    {formatDate(contract.autoApproveAt)}
                  </dd>
                </div>
              )}
              {contract.approvedAt && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Aprovado em</dt>
                  <dd className="font-medium text-foreground">
                    {formatDate(contract.approvedAt)}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
