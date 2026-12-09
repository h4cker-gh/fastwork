import { FolderPlus, ShieldCheck, Users, Wallet } from "lucide-react";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { useAuth } from "../features/auth/AuthContext";
import { DashboardStats } from "../features/dashboard/components/DashboardStats";
import { HowItWorks } from "../features/dashboard/components/HowItWorks";
import { MyProjectsSection } from "../features/dashboard/components/MyProjectsSection";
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
    <div className="space-y-8 lg:space-y-10 pb-6">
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

      {/* Stats Section */}
      <section aria-labelledby="dashboard-summary-heading">
        <div className="mb-6 flex items-center justify-between">
          <h2 id="dashboard-summary-heading" className="text-xl font-bold text-foreground">
            Suas Estatísticas
          </h2>
        </div>
        <DashboardStats
          totalProjects={summary.projectCount}
          pendingProposals={0}
          completedProjects={summary.activeContracts}
          totalEarned={summary.balanceCents}
        />
      </section>

      {/* My Projects Section - Role check disabled due to type mismatch */}
      {/* 
      {user?.role === "client" && (
        <MyProjectsSection
          title="Meus Projetos Publicados"
          description="Comece publicando um novo projeto e receba propostas de freelancers."
          status="open"
          icon={FolderPlus}
        />
      )}
      */}

      <QuickActions />
      {!summary.error && (
        <RecentContracts contracts={summary.contracts} isLoading={summary.isLoading} />
      )}
      <HowItWorks />
    </div>
  );
}
