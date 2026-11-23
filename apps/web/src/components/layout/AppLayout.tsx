// Made by Hexo
import {
  FileCheck,
  FileText,
  FolderPlus,
  LogOut,
  MessageSquare,
  Star,
  User,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { PageBackground } from "../ui/PageBackground";
import { ThemeToggle } from "../ui/ThemeToggle";
import { cn } from "../../lib/cn";
import { useAuth } from "../../features/auth/AuthContext";

type NavItem = {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const NAV_ITEMS: NavItem[] = [
  { to: "/painel", label: "Painel", icon: FolderPlus },
  { to: "/projetos", label: "Projetos", icon: FolderPlus },
  { to: "/propostas", label: "Propostas", icon: FileText },
  { to: "/contratos", label: "Contratos", icon: FileCheck },
  { to: "/mensagens", label: "Mensagens", icon: MessageSquare },
  { to: "/carteira", label: "Carteira", icon: Wallet },
  { to: "/avaliacoes", label: "Avaliações", icon: Star },
  { to: "/perfil", label: "Perfil", icon: User },
];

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
      <Wallet className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

/** Dropdown menu triggered by avatar click. */
function AvatarMenu({
  user,
  onLogout,
  isOpen,
  onClose,
}: {
  user: { name: string; email: string };
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          aria-hidden="true"
          onClick={onClose}
        />
      )}
      <div className="absolute right-0 top-12 z-50 w-64 origin-top-right rounded-2xl border border-border bg-card p-1 shadow-lg shadow-black/20 ring-1 ring-black/5 transition focus-within:ring-ring">
        <div className="px-4 pt-3 pb-2">
          <p className="truncate text-sm font-semibold text-foreground">
            {user.name}
          </p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <div className="mt-1 border-t border-border" />
        <Link
          to="/perfil"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
            "text-foreground hover:bg-surface"
          )}
          onClick={onClose}
        >
          <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          Meu perfil
        </Link>
        <button
          type="button"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
            "text-danger hover:bg-danger/10"
          )}
          onClick={() => {
            onClose();
            onLogout();
          }}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sair
        </button>
      </div>
    </>
  );
}

/** Authenticated shell with refined top navigation bar. */
export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate("/entrar", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }

  function toggleMobileMenu() {
    setMenuOpen((prev) => !prev);
    setAvatarMenuOpen(false);
  }

  return (
    <PageBackground>
      <div className="flex min-h-screen flex-col">
        {/* ── Sticky header ────────────────────────────────────────── */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6">
            {/* Left: logo */}
            <div className="flex items-center gap-6">
              <Logo to="/" label="Ir para o painel" />

              {/* Desktop nav */}
              <nav
                aria-label="Navegação principal"
                className="hidden lg:block"
              >
                <ul className="flex items-center gap-1">
                  {NAV_ITEMS.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === "/painel"}
                        className={({ isActive }) =>
                          cn(
                            "relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                            "text-muted-foreground hover:text-foreground",
                            isActive && "text-foreground"
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <item.icon
                              className={cn(
                                "h-4 w-4",
                                isActive
                                  ? "text-foreground"
                                  : "text-muted-foreground"
                              )}
                              aria-hidden="true"
                            />
                            <span>{item.label}</span>
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className="absolute -bottom-0 left-3 right-3 h-0.5 rounded-full bg-primary"
                              />
                            )}
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Right: actions */}
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <WalletLink />

              {/* Avatar + dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAvatarMenuOpen((prev) => !prev);
                    setMenuOpen(false);
                  }}
                  aria-label="Menu do usuário"
                  aria-expanded={avatarMenuOpen}
                  className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Avatar
                    name={user?.name ?? "Fastwork"}
                    src={user?.avatarUrl}
                    size="sm"
                  />
                </button>

                {avatarMenuOpen && (
                  <AvatarMenu
                    user={{ name: user!.name, email: user!.email }}
                    onLogout={handleLogout}
                    isOpen={avatarMenuOpen}
                    onClose={() => setAvatarMenuOpen(false)}
                  />
                )}
              </div>

              {/* Hamburger (mobile only) */}
              <button
                type="button"
                onClick={toggleMobileMenu}
                aria-label="Abrir menu"
                aria-expanded={menuOpen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-surface hover:text-foreground lg:hidden"
              >
                {menuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="4" y1="6" x2="20" y2="6" />
                    <line x1="4" y1="12" x2="20" y2="12" />
                    <line x1="4" y1="18" x2="20" y2="18" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Mobile dropdown menu */}
          {menuOpen && (
            <div className="border-t border-border bg-background/95 px-6 pb-4 pt-2 lg:hidden">
              <nav aria-label="Navegação principal">
                <ul className="flex flex-col gap-1">
                  {NAV_ITEMS.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === "/painel"}
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            "flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                            "text-muted-foreground hover:bg-surface hover:text-foreground",
                            isActive && "bg-surface text-foreground"
                          )
                        }
                      >
                        <item.icon className="h-4 w-4" aria-hidden="true" />
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          )}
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
