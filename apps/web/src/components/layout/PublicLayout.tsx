// Made by Hexo
import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import { ButtonLink } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { PageBackground } from "../ui/PageBackground";
import { ThemeToggle } from "../ui/ThemeToggle";
import { cn } from "../../lib/cn";

/** Public nav items for the header. */
const PUBLIC_NAV_ITEMS = [
  { to: "/", label: "Início" },
  { to: "/sobre-nos", label: "Sobre" },
  { to: "/ajuda", label: "Ajuda" },
] as const;

/** Icon button linking to /carteira (wallet). */
function WalletLink() {
  return (
    <Link
      to="/carteira"
      aria-label="Abrir carteira"
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      )}
    >
      <svg
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
        <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
        <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
      </svg>
    </Link>
  );
}

/** Authenticated shell for landing, about, and help pages. */
export function PublicLayout() {
  const { user } = useAuth();

  return (
    <PageBackground>
      <div className="flex min-h-screen flex-col">
        {/* ── Sticky header ────────────────────────────────────────── */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6">
            {/* Left: logo */}
            <Logo to="/" label="Ir para a página inicial" />

            {/* Center nav */}
            <nav aria-label="Navegação principal" className="hidden items-center gap-1 md:flex">
              <ul className="flex items-center gap-1">
                {PUBLIC_NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={cn(
                        "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Right: actions */}
            <div className="flex items-center gap-2">
              <WalletLink />
              <ThemeToggle />

              {user ? (
                <ButtonLink to="/painel" size="sm">
                  Painel
                </ButtonLink>
              ) : (
                <>
                  <ButtonLink to="/entrar" size="sm" variant="ghost">
                    Entrar
                  </ButtonLink>
                  <ButtonLink to="/cadastrar" size="sm">
                    Cadastrar-se
                  </ButtonLink>
                </>
              )}
            </div>
          </div>

          {/* Mobile nav dropdown */}
          <MobilePublicNav />
        </header>

        {/* ── Main content ─────────────────────────────────────────── */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
          <Outlet />
        </main>

        {/* ── Footer ───────────────────────────────────────────────── */}
        <footer className="border-t border-border">
          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-6 py-6 text-sm text-muted-foreground">
            <span>Fastwork</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </footer>
      </div>
    </PageBackground>
  );
}

/** Mobile nav links shown below the header on small screens. */
function MobilePublicNav() {
  const [open, setOpen] = useState(false);
  return (
    <div className="block border-t border-border bg-background/95 px-6 pb-4 pt-2 md:hidden">
      <nav aria-label="Navegação principal">
        <ul className="flex flex-col gap-1">
          {PUBLIC_NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
