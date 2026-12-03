import { Link } from "react-router-dom";
import { ContentContainer } from "../../../components/layout/ContentContainer";
import { Logo } from "../../../components/ui/Logo";
import { useAuth } from "../../auth/AuthContext";

/** Landing footer with the product mark and session-aware shortcut. */
export function LandingFooter() {
  const { user } = useAuth();

  return (
    <footer className="border-t border-border/50 bg-background py-10">
      <ContentContainer className="flex flex-col items-center justify-between gap-6 sm:flex-row">
        <Logo />
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Fastwork. Todos os direitos reservados.
        </p>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#como-funciona" className="transition-colors hover:text-foreground">
            Como funciona
          </a>
          <Link
            to={user ? "/painel" : "/entrar"}
            className="transition-colors hover:text-foreground"
          >
            {user ? "Painel" : "Entrar"}
          </Link>
        </div>
      </ContentContainer>
    </footer>
  );
}
