// Made by Hexo
import {
  FolderPlus,
  MessageSquare,
  ShieldCheck,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../features/auth/AuthContext";
import { Avatar } from "../components/ui/Avatar";
import { Button, ButtonLink } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { cn } from "../lib/cn";
import { ApiError, apiRequest } from "../lib/api";

interface ProjectItem {
  id: string;
  title: string;
  status: string;
}

interface ProposalItem {
  id: string;
  status: string;
}

interface ContractSummary {
  id: string;
  status: string;
}

interface ProjectCountResponse {
  projects: ProjectItem[];
}

interface ProposalCountResponse {
  proposals: ProposalItem[];
}

interface ContractCountResponse {
  contracts: ContractSummary[];
}

/** Stat card — clickable when href is provided. */
function StatCard({
  label,
  value,
  icon: Icon,
  href,
  color,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  color: string;
}) {
  const content = (
    <>
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
          color
        )}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="ml-3 min-w-0">
        <p className="truncate text-2xl font-bold text-foreground">{value}</p>
        <p className="truncate text-sm text-muted-foreground">{label}</p>
      </div>
    </>
  );

  return (
    <div
      className={cn(
        "group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all hover:border-border/80 hover:bg-surface/50",
        href && "cursor-pointer"
      )}
    >
      {href ? (
        <ButtonLink
          to={href}
          variant="ghost"
          size="default"
          className={cn(
            "!flex !w-full !justify-start !gap-4 !rounded-2xl !px-0 !py-0 !text-left"
          )}
        >
          {content}
        </ButtonLink>
      ) : (
        content
      )}
    </div>
  );
}

/** Quick action card with icon, title, description, and link. */
function QuickActionCard({
  icon: Icon,
  title,
  description,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <ButtonLink
      to={href}
      variant="secondary"
      className={cn(
        "flex h-full flex-col items-start gap-3 rounded-2xl border border-border bg-card p-6 text-left transition-all hover:border-primary/20 hover:bg-surface/50"
      )}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand ring-1 ring-inset ring-brand/20">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div>
        <h3 className="font-semibold text-foreground">{title}</h3>
        <p className="mt-1 text-sm leading-5 text-muted-foreground">
          {description}
        </p>
      </div>
    </ButtonLink>
  );
}

/** Step card for the "how it works" section. */
function HowItWorksStep({
  step,
  title,
  description,
}: {
  step: number;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 transition-all hover:border-border/80 hover:bg-surface/30">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
        {step}
      </div>
      <h3 className="mt-3 font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

/** Signed-in home screen with account summary, stats, and quick actions. */
export function DashboardPage() {
  const { user } = useAuth();

  const { data: projectsData } = useQuery<ProjectItem[]>({
    queryKey: ["dashboard", "project-count"],
    queryFn: async () => {
      try {
        const resp = await apiRequest<ProjectCountResponse>(
          "/projects?page=1&limit=1"
        );
        return resp.projects;
      } catch {
        return [];
      }
    },
  });

  const { data: proposalsData } = useQuery<ProposalItem[]>({
    queryKey: ["dashboard", "proposal-count"],
    queryFn: async () => {
      try {
        const resp = await apiRequest<ProposalCountResponse>(
          "/proposals?status=ALL"
        );
        return resp.proposals;
      } catch {
        return [];
      }
    },
  });

  const { data: contractsData } = useQuery<ContractSummary[]>({
    queryKey: ["dashboard", "contract-count"],
    queryFn: async () => {
      try {
        const resp = await apiRequest<ContractCountResponse>(
          "/contracts?role=all"
        );
        return resp.contracts;
      } catch {
        return [];
      }
    },
  });

  const { data: balanceData } = useQuery<{ balanceCents: number }>({
    queryKey: ["dashboard", "wallet-balance"],
    queryFn: async () => {
      try {
        return await apiRequest<{ balanceCents: number }>("/wallet/balance");
      } catch {
        return { balanceCents: 0 };
      }
    },
  });

  if (!user) {
    return null;
  }

  const firstName = user.name.split(" ")[0];
  const roleLabel = user.role === "ADMIN" ? "Administrador" : "Membro";
  const projectCount = projectsData?.length ?? 0;
  const proposalCount = proposalsData?.length ?? 0;
  const contractCount = contractsData?.length ?? 0;
  const balanceDisplay = balanceData
    ? `R$ ${(balanceData.balanceCents / 100).toLocaleString("pt-BR")}`
    : "Carregando…";

  const activeContracts =
    contractsData?.filter((c) =>
      ["AWAITING_DEPOSIT", "FUNDED", "IN_PROGRESS", "DELIVERED", "REVISION"].includes(
        c.status
      )
    ).length ?? 0;

  return (
    <div className="space-y-8">
      {/* ── Welcome header ───────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card">
        {/* Decorative glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 h-64 w-64 rounded-full bg-brand/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-[#3665f5]/10 blur-3xl"
        />

        <div className="relative px-6 py-6 sm:px-8 sm:py-8">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-link">
            <Zap className="h-3 w-3" aria-hidden="true" />
            Painel
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Olá, {firstName}.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Acompanhe seus projetos, propostas e contratos. Tudo em um só
            lugar.
          </p>
        </div>
      </section>

      {/* ── Profile preview ──────────────────────────────────────── */}
      <section className="flex flex-col gap-5 rounded-2xl border border-border bg-card px-6 py-6 sm:flex-row sm:items-start sm:justify-between sm:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={user.name} src={user.avatarUrl} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-foreground">
              {user.name}
            </p>
            <p className="truncate text-sm text-muted-foreground">
              {user.email}
            </p>
            <span className="mt-1.5 inline-flex rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-soft-foreground">
              {roleLabel}
            </span>
          </div>
        </div>
        <ButtonLink to="/perfil" size="sm" className="shrink-0">
          Abrir perfil
        </ButtonLink>
      </section>

      {user.bio?.trim() && (
        <p className="mx-auto max-w-2xl text-center text-sm leading-6 text-muted-foreground">
          {user.bio}
        </p>
      )}

      {user.skills.length > 0 && (
        <ul
          className="mx-auto flex max-w-2xl flex-wrap justify-center gap-2"
          aria-label="Habilidades"
        >
          {user.skills.slice(0, 6).map((skill) => (
            <li
              key={skill}
              className="inline-flex items-center rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-foreground ring-1 ring-inset ring-border"
            >
              {skill}
            </li>
          ))}
          {user.skills.length > 6 && (
            <li className="inline-flex items-center rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-muted-foreground ring-1 ring-inset ring-border">
              +{user.skills.length - 6}
            </li>
          )}
        </ul>
      )}

      {/* ── Stats ────────────────────────────────────────────────── */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          Resumo
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Projetos publicados"
            value={projectCount.toString()}
            icon={FolderPlus}
            href="/projetos"
            color="bg-[#3665f5]/10 text-[#7d9cff] ring-[#7d9cff]/20"
          />
          <StatCard
            label="Propostas enviadas"
            value={proposalCount.toString()}
            icon={Users}
            href="/propostas"
            color="bg-[#ffc633]/10 text-[#ffd76a] ring-[#ffd76a]/20"
          />
          <StatCard
            label="Contratos ativos"
            value={activeContracts.toString()}
            icon={ShieldCheck}
            href="/contratos"
            color="bg-[#00e676]/10 text-[#4ade80] ring-[#4ade80]/20"
          />
          <StatCard
            label="Saldo na carteira"
            value={balanceDisplay}
            icon={Wallet}
            href="/carteira"
            color="bg-[#9B00FF]/10 text-[#b333ff] ring-[#b333ff]/20"
          />
        </div>
      </section>

      {/* ── Quick actions ────────────────────────────────────────── */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          Ações rápidas
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickActionCard
            icon={FolderPlus}
            title="Publicar um projeto"
            description="Descreva o que precisa, o prazo e o orçamento."
            href="/projetos/novo"
          />
          <QuickActionCard
            icon={Users}
            title="Explorar projetos"
            description="Encontre trabalhos que combinam com suas habilidades."
            href="/projetos"
          />
          <QuickActionCard
            icon={MessageSquare}
            title="Conversas"
            description="Mensagens e histórico dos seus contratos."
            href="/mensagens"
          />
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────── */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          Como funciona
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <HowItWorksStep
            step={1}
            title="Publique"
            description="Descreva o projeto com detalhes, defina prazo e orçamento."
          />
          <HowItWorksStep
            step={2}
            title="Contrate"
            description="Compare propostas, perfis e avaliações para escolher o ideal."
          />
          <HowItWorksStep
            step={3}
            title="Pague com segurança"
            description="O valor fica protegido até você aprovar a entrega final."
          />
        </div>
      </section>

      {/* ── Recent activity (placeholder) ────────────────────────── */}
      <section>
        <EmptyState
          icon={Zap}
          title="Sem atividades recentes"
          description="Suas interações com projetos e contratos aparecerão aqui."
          action={
            <ButtonLink to="/projetos/novo" size="sm" variant="brand">
              Publicar um projeto
            </ButtonLink>
          }
        />
      </section>
    </div>
  );
}
