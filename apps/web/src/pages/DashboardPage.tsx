import { FolderPlus, ShieldCheck, Users, Wallet } from "lucide-react";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { useAuth } from "../features/auth/AuthContext";
import { HowItWorks } from "../features/dashboard/components/HowItWorks";
import { ProfileSummary } from "../features/dashboard/components/ProfileSummary";
import { QuickActions } from "../features/dashboard/components/QuickActions";
import { RecentContracts } from "../features/dashboard/components/RecentContracts";
import { StatCard } from "../features/dashboard/components/StatCard";
import { WelcomeBanner } from "../features/dashboard/components/WelcomeBanner";
import { useDashboardSummary } from "../features/dashboard/useDashboardSummary";
import { formatCents } from "../lib/formatters";

/** Signed-in home screen with account summary, stats, and quick actions. */
export function DashboardPage() {
  const { user } = useAuth();
  const summary = useDashboardSummary();

  if (!user) {
    return null;
  }

  const firstName = user.name.split(" ")[0];
  const value = (count: number) => (summary.isLoading ? "…" : String(count));
  const balance = summary.isLoading ? "…" : formatCents(summary.balanceCents);

  return (
    <div className="space-y-6 lg:space-y-8">
      <WelcomeBanner firstName={firstName} />

      {summary.error && (
        <Alert>
          Não foi possível atualizar todo o resumo agora.{" "}
          <button
            type="button"
            onClick={summary.refetch}
            className="font-semibold underline underline-offset-2"
          >
            Tentar novamente
          </button>
        </Alert>
      )}

      <ProfileSummary user={user} />

      <section aria-labelledby="dashboard-summary-heading">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="dashboard-summary-heading" className="text-lg font-semibold text-foreground">
            Resumo
          </h2>
          {summary.error && (
            <Button variant="ghost" size="sm" onClick={summary.refetch}>
              Atualizar
            </Button>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Projetos publicados"
            value={value(summary.projectCount)}
            icon={FolderPlus}
            href="/projetos"
            tone="primary"
          />
          <StatCard
            label="Propostas enviadas"
            value={value(summary.proposalCount)}
            icon={Users}
            href="/propostas"
            tone="brand"
          />
          <StatCard
            label="Contratos ativos"
            value={value(summary.activeContracts)}
            icon={ShieldCheck}
            href="/contratos"
            tone="success"
          />
          <StatCard
            label="Saldo na carteira"
            value={balance}
            icon={Wallet}
            href="/carteira"
            tone="accent"
          />
        </div>
      </section>

      <QuickActions />
      {!summary.error && (
        <RecentContracts contracts={summary.contracts} isLoading={summary.isLoading} />
      )}
      <HowItWorks />
    </div>
  );
}
