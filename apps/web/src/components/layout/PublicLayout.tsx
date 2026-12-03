// Made by Hexo
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "../../features/auth/AuthContext";
import { ButtonLink } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { PageBackground } from "../ui/PageBackground";
import { ThemeToggle } from "../ui/ThemeToggle";
import { cn } from "../../lib/cn";
import { ContentContainer } from "./ContentContainer";

const PUBLIC_NAV_ITEMS = [
  { to: "/", label: "Início" },
  { to: "/projetos", label: "Projetos" },
  { to: "/sobre-nos", label: "Sobre" },
] as const;

/** Public nav links styled consistently on desktop and in the mobile drawer. */
function PublicNavLink({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        cn(
          "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isActive && "text-foreground",
        )
      }
    >
      {label}
    </NavLink>
  );
}

/** Public shell for landing-adjacent, about, and profile pages. */
export function PublicLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <PageBackground>
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
          <ContentContainer className="flex h-16 items-center justify-between gap-4">
            <Logo to="/" label="Ir para a página inicial" className="shrink-0" />

            <nav aria-label="Navegação principal" className="hidden items-center gap-1 md:flex">
              {PUBLIC_NAV_ITEMS.map((item) => (
                <PublicNavLink key={item.to} {...item} />
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <ThemeToggle />

              {user ? (
                <ButtonLink to="/painel" size="sm">
                  Painel
                </ButtonLink>
              ) : (
                <>
                  <ButtonLink
                    to="/entrar"
                    size="sm"
                    variant="ghost"
                    className="hidden md:inline-flex"
                  >
                    Entrar
                  </ButtonLink>
                  <ButtonLink to="/cadastrar" size="sm" className="hidden sm:inline-flex">
                    Cadastrar-se
                  </ButtonLink>
                </>
              )}

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={menuOpen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
              >
                {menuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </ContentContainer>

          {menuOpen && (
            <div className="border-t border-border bg-background/95 md:hidden">
              <ContentContainer className="pb-4 pt-2">
                <nav aria-label="Navegação principal">
                  <ul className="flex flex-col gap-1">
                    {PUBLIC_NAV_ITEMS.map((item) => (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          className="flex items-center rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                    {!user && (
                      <>
                        <li className="pt-2">
                          <ButtonLink to="/entrar" variant="secondary" className="w-full">
                            Entrar
                          </ButtonLink>
                        </li>
                        <li>
                          <ButtonLink to="/cadastrar" className="w-full">
                            Criar conta grátis
                          </ButtonLink>
                        </li>
                      </>
                    )}
                  </ul>
                </nav>
              </ContentContainer>
            </div>
          )}
        </header>

        <main className="flex-1 py-6 sm:py-8">
          <ContentContainer>
            <Outlet />
          </ContentContainer>
        </main>

        <footer className="border-t border-border">
          <ContentContainer className="flex flex-wrap items-center justify-between gap-2 py-6 text-sm text-muted-foreground">
            <span>Fastwork</span>
            <span>© {new Date().getFullYear()}</span>
          </ContentContainer>
        </footer>
      </div>
    </PageBackground>
  );
}
