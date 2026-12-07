// Made by Hexo
import {
  Bell,
  FileCheck,
  FileText,
  FolderPlus,
  LogOut,
  Menu,
  MessageSquare,
  Star,
  User,
  Wallet,
  X,
  Home,
  Briefcase,
  TrendingUp,
  Database,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Avatar } from "../ui/Avatar";
import { Logo } from "../ui/Logo";
import { PageBackground } from "../ui/PageBackground";
import { ThemeToggle } from "../ui/ThemeToggle";
import { cn } from "../../lib/cn";
import { useAuth } from "../../features/auth/AuthContext";
import { useNotifications } from "../../features/notifications/useNotifications";
import { NotificationWatcher } from "../../features/notifications/NotificationWatcher";
import { ContentContainer } from "./ContentContainer";
import { Button } from "../ui/Button";

type NavItem = {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  section: "dashboard" | "projects" | "freelance" | "account";
};

const CLIENT_NAV_ITEMS: NavItem[] = [
  { to: "/painel", label: "Painel", icon: Home, section: "dashboard" },
  { to: "/projetos", label: "Projetos", icon: FolderPlus, section: "projects" },
  { to: "/notificacoes", label: "Notificações", icon: Bell, section: "dashboard" },
  { to: "/carteira", label: "Carteira", icon: Wallet, section: "account" },
  { to: "/pix", label: "PIX", icon: Wallet, section: "account" },
];

const FREELANCER_NAV_ITEMS: NavItem[] = [
  { to: "/painel", label: "Painel", icon: Home, section: "dashboard" },
  { to: "/projetos", label: "Projetos", icon: Briefcase, section: "projects" },
  { to: "/propostas", label: "Minhas Propostas", icon: TrendingUp, section: "freelance" },
  { to: "/notificacoes", label: "Notificações", icon: Bell, section: "dashboard" },
  { to: "/carteira", label: "Carteira", icon: Wallet, section: "account" },
  { to: "/pix", label: "PIX", icon: Wallet, section: "account" },
];

const NAV_ITEMS = (userRole: string) =>
  userRole === "client" ? CLIENT_NAV_ITEMS : FREELANCER_NAV_ITEMS;

/** Small unread-count badge shown beside the notifications entry. */
function NotificationBadge({ count }: { count: number }) {
  return (
    <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white animate-pulse">
      {count > 99 ? "99+" : count}
      <span className="sr-only"> notificações não lidas</span>
    </span>
  );
}

const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
  cn(
    "relative flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
    "text-muted-foreground hover:text-foreground hover:bg-gradient-to-r hover:from-amber-500/10 hover:to-amber-600/10",
    isActive && "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/20"
  );

/** Icon button linking to /carteira (wallet). */
function WalletLink() {
  return (
    <Link
      to="/carteira"
      aria-label="Abrir carteira"
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Wallet className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

/** Dropdown menu triggered by avatar click. */
function AvatarMenu({
  user,
  onLogout,
  onClose,
}: {
  user: { name: string; email: string; role?: string };
  onLogout: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <div className="fixed inset-0 z-40" aria-hidden="true" onClick={onClose} />
      <div className="absolute right-0 top-12 z-50 w-64 origin-top-right rounded-2xl border border-border bg-card p-1 shadow-lg shadow-black/20 ring-1 ring-black/5">
        <div className="px-4 pb-2 pt-3">
          <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <div className="mt-1 border-t border-border" />
        <Link
          to="/perfil"
          className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface"
          onClick={onClose}
        >
          <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          Meu perfil
        </Link>
        {user.role === "ADMIN" && (
          <>
            <Link
              to="/admin"
              className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-amber-600 transition-colors hover:bg-amber-50 dark:hover:bg-amber-900/20"
              onClick={onClose}
            >
              <Database className="h-4 w-4 text-amber-600" aria-hidden="true" />
              Painel Admin
            </Link>
            <div className="mt-1 border-t border-border" />
          </>
        )}
        <button
          type="button"
          className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-danger transition-colors hover:bg-danger/10"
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

/** Authenticated shell with a responsive top navigation bar. */
export function AppLayout() {
  const { user, logout } = useAuth();
  const { data: notificationData } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const unreadCount = notificationData?.unreadCount ?? 0;

  useEffect(() => {
    setMenuOpen(false);
    setAvatarMenuOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate("/entrar", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <PageBackground>
      <NotificationWatcher notifications={notificationData?.notifications} />
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
          <ContentContainer className="flex h-16 items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4 2xl:gap-6">
              <Logo to="/painel" label="Ir para o painel" className="shrink-0" />

              <nav aria-label="Navegação principal" className="hidden xl:block">
                <ul className="flex items-center gap-1">
                  {NAV_ITEMS(user?.role ?? "freelancer").map((item) => (
                    <li key={item.to}>
                      <NavLink to={item.to} end={item.to === "/painel"} className={navLinkClasses}>
                        {({ isActive }) => (
                          <>
                            <item.icon
                              className={cn(
                                "h-4 w-4",
                                isActive ? "text-foreground" : "text-muted-foreground",
                              )}
                              aria-hidden="true"
                            />
                            <span>{item.label}</span>
                            {item.to === "/notificacoes" && unreadCount > 0 && (
                              <NotificationBadge count={unreadCount} />
                            )}
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className="absolute -bottom-0 left-2.5 right-2.5 h-0.5 rounded-full bg-primary"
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

            <div className="flex shrink-0 items-center gap-3">
              <ThemeToggle />
              <WalletLink />
              
              {/* Publicar Projeto Button (Client only) -暂时禁用，等待角色类型对齐 */}
              {/* 
              {user?.role === "client" && (
                <ButtonLink to="/projetos/novo" size="sm" className="hidden sm:flex gap-2">
                  <FolderPlus className="h-4 w-4" />
                  Publicar
                </ButtonLink>
              )}
              */}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAvatarMenuOpen((prev) => !prev);
                    setMenuOpen(false);
                  }}
                  aria-label="Menu do usuário"
                  aria-expanded={avatarMenuOpen}
                  className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-transform hover:scale-105"
                >
                  <Avatar name={user?.name ?? "Fastwork"} src={user?.avatarUrl} size="sm" />
                </button>

                {avatarMenuOpen && user && (
                  <AvatarMenu
                    user={{ name: user.name, email: user.email, role: user.role }}
                    onLogout={handleLogout}
                    onClose={() => setAvatarMenuOpen(false)}
                  />
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setAvatarMenuOpen(false);
                }}
                aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={menuOpen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:hidden"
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
            <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border bg-background/95 xl:hidden">
              <ContentContainer className="pb-4 pt-2">
                <nav aria-label="Navegação principal">
                  <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {NAV_ITEMS(user?.role ?? "freelancer").map((item) => (
                      <li key={item.to}>
                        <NavLink
                          to={item.to}
                          end={item.to === "/painel"}
                          className={({ isActive }) =>
                            cn(
                              "flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                              "text-muted-foreground hover:bg-surface hover:text-foreground",
                              isActive && "bg-surface text-foreground",
                            )
                          }
                        >
                          <item.icon className="h-4 w-4" aria-hidden="true" />
                          <span className="flex-1">{item.label}</span>
                          {item.to === "/notificacoes" && unreadCount > 0 && (
                            <NotificationBadge count={unreadCount} />
                          )}
                        </NavLink>
                      </li>
                    ))}
                    {user?.role === "ADMIN" && (
                      <li className="sm:col-span-2">
                        <NavLink
                          to="/admin"
                          className={({ isActive }) =>
                            cn(
                              "flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                              "text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20",
                              isActive && "bg-amber-50 dark:bg-amber-900/20",
                            )
                          }
                        >
                          <Database className="h-4 w-4" aria-hidden="true" />
                          <span className="flex-1">Painel Admin</span>
                        </NavLink>
                      </li>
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
