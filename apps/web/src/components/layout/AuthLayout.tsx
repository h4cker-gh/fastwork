// Made by Hexo
import { CheckCircle2, ShieldCheck, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "../../components/ui/Logo";
import { ThemeToggle } from "../../components/ui/ThemeToggle";
import { cn } from "../../lib/cn";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
};

const benefits = [
  "Pagamento protegido até a aprovação da entrega",
  "Propostas organizadas em um único painel",
  "Perfis com avaliações de trabalhos anteriores",
];

/** Two-column shell shared by the login and registration screens. */
export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* ── Left decorative panel ────────────────────────────────── */}
      <aside
        aria-hidden="true"
        className={cn(
          "relative hidden h-screen overflow-hidden bg-gradient-to-b from-[#0a0f1a] via-[#0d1225] to-[#111b2b] lg:block lg:w-1/2"
        )}
      >
        {/* Grid texture overlay */}
        <div className="pointer-events-none absolute inset-0 bg-grid bg-grid-fade opacity-[0.15]" />

        {/* Soft glows */}
        <div
          className="pointer-events-none absolute left-0 top-0 h-[50rem] w-[50rem] rounded-full opacity-[0.07] blur-[140px]"
          style={{
            background: "radial-gradient(circle, #ffc633 0%, transparent 70%)",
          }}
        />
        <div
          className="pointer-events-none absolute -right-48 -bottom-48 h-[40rem] w-[40rem] rounded-full opacity-[0.05] blur-[120px]"
          style={{
            background: "radial-gradient(circle, #3665f5 0%, transparent 70%)",
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          {/* Top */}
          <Logo variant="light" />

          {/* Bottom */}
          <div className="max-w-md">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand/90">
              <Zap className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} aria-hidden="true" />
              Trabalho sem complicação
            </div>

            <h2 className="text-4xl font-bold leading-[1.15] text-white sm:text-5xl">
              Seu trabalho entregue.
              <br />
              <span className="text-brand">Seu pagamento protegido.</span>
            </h2>

            <p className="mt-4 max-w-sm text-base leading-7 text-white/50">
              Do primeiro contato à aprovação da entrega, tudo acontece em um só lugar.
            </p>

            <ul className="mt-8 space-y-5">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-sm text-white/65">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between text-xs text-white/40">
            <span>© {new Date().getFullYear()} Fastwork</span>
            <span className="flex items-center gap-1.5 text-brand/70">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Pagamento protegido
            </span>
          </div>
        </div>
      </aside>

      {/* ── Right form panel ─────────────────────────────────────── */}
      <main className="relative flex w-full items-center justify-center overflow-hidden bg-background lg:h-screen lg:w-1/2">
        {/* Subtle glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-32 h-[40rem] w-[40rem] rounded-full opacity-[0.04] blur-[100px]"
          style={{ background: "radial-gradient(circle, #ffc633 0%, transparent 70%)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-[40rem] w-[40rem] rounded-full opacity-[0.03] blur-[100px]"
          style={{ background: "radial-gradient(circle, #3665f5 0%, transparent 70%)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid bg-grid-fade opacity-[0.08]"
        />

        {/* Theme toggle */}
        <ThemeToggle className="absolute right-6 top-6 z-20" />

        {/* Form container */}
        <div className="relative z-10 w-full max-w-md px-6 py-12 lg:py-16">
          {/* Mobile logo */}
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {title}
            </h1>
            <p className="text-base leading-6 text-muted-foreground">{subtitle}</p>
          </div>

          <div className="mt-8">{children}</div>

          {footer && (
            <div className="mt-8 border-t border-border pt-6 text-center text-sm text-muted-foreground">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
