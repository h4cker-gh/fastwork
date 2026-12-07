import { FileText, DollarSign, Clock, CheckCircle2, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/Card";
import { cn } from "../../../lib/cn";
import { formatCents } from "../../../lib/formatters";

type DashboardStatsProps = {
  totalProjects: number;
  pendingProposals: number;
  completedProjects: number;
  totalEarned: number;
};

export function DashboardStats({
  totalProjects,
  pendingProposals,
  completedProjects,
  totalEarned,
}: DashboardStatsProps) {
  const stats = [
    {
      title: "Projetos Publicados",
      value: totalProjects,
      icon: FileText,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-100 dark:bg-amber-900/20",
    },
    {
      title: "Propostas Pendentes",
      value: pendingProposals,
      icon: Zap,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-100 dark:bg-amber-900/20",
    },
    {
      title: "Projetos Concluídos",
      value: completedProjects,
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-100 dark:bg-emerald-900/20",
    },
    {
      title: "Total Ganho",
      value: formatCents(totalEarned),
      icon: DollarSign,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-100 dark:bg-amber-900/20",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className={cn("h-4 w-4", stat.color)} />
          </CardHeader>
          <CardContent>
            <div className={cn("text-2xl font-bold", stat.color)}>
              {stat.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
