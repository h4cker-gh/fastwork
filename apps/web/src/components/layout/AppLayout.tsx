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
  FileJson,
  MessageCircle,
  Award,
  ChevronDown,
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
import { Button, ButtonLink } from "../ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/DropdownMenu";

// Navigation groups for better organization
interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: { to: string; label: string; icon?: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: Home,
    items: [
      { to: "/painel", label: "Painel", icon: Home },
      { to: "/notificacoes", label: "Notificações", icon: Bell },
    ],
  },
  {
    id: "projects",
    label: "Projetos",
    icon: Briefcase,
    items: [
      { to: "/projetos", label: "Browse Projetos", icon: FolderPlus },
      { to: "/projetos/novo", label: "Novo Projeto", icon: FolderPlus },
      { to: "/contratos", label: "Meus Contratos", icon: FileCheck },
    ],
  },
  {
    id: "freelance",
    label: "Freelance",
    icon: TrendingUp,
    items: [
      { to: "/propostas", label: "Minhas Propostas", icon: TrendingUp },
    ],
  },
  {
    id: "finance",
    label: "Financeiro",
    icon: Wallet,
    items: [
      { to: "/carteira", label: "Carteira", icon: Wallet },
      { to: "/pix", label: "PIX", icon: Wallet },
      { to: "/contratos", label: "Contratos", icon: FileJson },
    ],
  },
  {
    id: "content",
    label: "Conteúdo",
    icon: FileText,
    items: [
      { to: "/perfil", label: "Meu Perfil", icon: User },
      { to: "/mensagens", label: "Mensagens", icon: MessageCircle },
      { to: "/avaliacoes", label: "Avaliações", icon: Award },
    ],
  },
];

/** Small unread-count badge shown beside the notifications entry. */
function NotificationBadge({ count }: { count: number }) {
  return (
    <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white animate-pulse">
      {count > 99 ? "99+" : count}
      <span className="sr-only"> notificações não lidas</span>
    </span>
  );
}

// Active link classes for navigation
const activeLinkClasses = "bg-gradient-to-r from-amber-500/10 to-amber-600/10 text-amber-600 dark:text-amber-500";

// Inactive link classes for navigation
const inactiveLinkClasses = "text-muted-foreground hover:text-foreground hover:bg-amber-500/5 dark:hover:bg-amber-500/10";

// Nav item base classes
const navItemBaseClasses = "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ease-out";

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
                <ul className="flex items-center gap-2">
                  {NAV_GROUPS.map((group) => {
                    // Determine active state based on current path
                    const isActive = group.items.some(item => 
                      location.pathname === item.to || 
                      (item.to !== "/painel" && location.pathname.startsWith(item.to))
                    );
                    
                    return (
                      <li key={group.id}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              className={cn(
                                navItemBaseClasses,
                                isActive ? activeLinkClasses : inactiveLinkClasses,
                                "hover:bg-amber-500/5 dark:hover:bg-amber-500/10"
                              )}
                            >
                              <group.icon
                                className={cn(
                                  "h-4 w-4",
                                  isActive ? "text-amber-600 dark:text-amber-500" : "text-muted-foreground"
                                )}
                                aria-hidden="true"
                              />
                              <span className={isActive ? "text-amber-600 dark:text-amber-500" : ""}>{group.label}</span>
                              <ChevronDown className={cn("h-3 w-3 transition-transform", isActive ? "text-amber-600 dark:text-amber-500" : "")} />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="w-48">
                            {group.items.map((item) => {
                              const itemIsActive = location.pathname === item.to;
                              return (
                                <DropdownMenuItem key={item.to} asChild>
                                  <Link
                                    to={item.to}
                                    className={cn(
                                      "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                                      itemIsActive 
                                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-500" 
                                        : "text-muted-foreground hover:bg-amber-500/5 dark:hover:bg-amber-500/10 hover:text-foreground"
                                    )}
                                    onClick={() => setMenuOpen(false)}
                                  >
                                    {item.icon && (
                                      <item.icon className="h-4 w-4" aria-hidden="true" />
                                    )}
                                    <span className="flex-1">{item.label}</span>
                                    {item.to === "/notificacoes" && unreadCount > 0 && (
                                      <NotificationBadge count={unreadCount} />
                                    )}
                                  </Link>
                                </DropdownMenuItem>
                              );
                            })}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </li>
                    );
                  })}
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
                  <ul className="grid grid-cols-1 gap-2">
                    {NAV_GROUPS.map((group) => {
                      const isActive = group.items.some(item => 
                        location.pathname === item.to || 
                        (item.to !== "/painel" && location.pathname.startsWith(item.to))
                      );
                      
                      return (
                        <li key={group.id}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                className={cn(
                                  "flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                                  isActive ? activeLinkClasses : "text-muted-foreground hover:bg-amber-500/5 dark:hover:bg-amber-500/10",
                                )}
                              >
                                <div className="flex items-center gap-2.5">
                                  <group.icon
                                    className={cn(
                                      "h-4 w-4",
                                      isActive ? "text-amber-600 dark:text-amber-500" : "text-muted-foreground"
                                    )}
                                    aria-hidden="true"
                                  />
                                  <span className={isActive ? "text-amber-600 dark:text-amber-500" : ""}>{group.label}</span>
                                </div>
                                <ChevronDown className={cn("h-4 w-4 transition-transform", isActive ? "text-amber-600 dark:text-amber-500" : "")} />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-full">
                              {group.items.map((item) => {
                                const itemIsActive = location.pathname === item.to;
                                return (
                                  <DropdownMenuItem key={item.to} asChild>
                                    <Link
                                      to={item.to}
                                      className={cn(
                                        "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                                        itemIsActive 
                                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-500" 
                                          : "text-muted-foreground hover:bg-amber-500/5 dark:hover:bg-amber-500/10 hover:text-foreground"
                                      )}
                                      onClick={() => {
                                        setMenuOpen(false);
                                        setAvatarMenuOpen(false);
                                      }}
                                    >
                                      {item.icon && (
                                        <item.icon className="h-4 w-4" aria-hidden="true" />
                                      )}
                                      <span className="flex-1">{item.label}</span>
                                      {item.to === "/notificacoes" && unreadCount > 0 && (
                                        <NotificationBadge count={unreadCount} />
                                      )}
                                    </Link>
                                  </DropdownMenuItem>
                                );
                              })}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </li>
                      );
                    })}
                    {user?.role === "ADMIN" && (
                      <li className="col-span-1">
                        <NavLink
                          to="/admin"
                          className={({ isActive }) =>
                            cn(
                              "flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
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
