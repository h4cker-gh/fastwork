import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ButtonLink } from "../../../components/ui/Button";
import { ContentContainer } from "../../../components/layout/ContentContainer";
import { Logo } from "../../../components/ui/Logo";
import { ThemeToggle } from "../../../components/ui/ThemeToggle";
import { useAuth } from "../../auth/AuthContext";

const sectionLinks = [
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#para-freelancers", label: "Para freelancers" },
];

/** Public landing header with anchor navigation and session-aware actions. */
export function LandingHeader() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <ContentContainer className="flex h-16 items-center justify-between gap-4">
        <Logo to="/" className="shrink-0" />

        <nav className="hidden items-center gap-6 md:flex" aria-label="Navegação da página">
          {sectionLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />

          {user ? (
            <ButtonLink to="/painel" size="sm">
              Painel
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          ) : (
            <>
              <ButtonLink to="/entrar" variant="ghost" size="sm" className="max-sm:hidden">
                Entrar
              </ButtonLink>
              <ButtonLink to="/cadastrar" size="sm">
                Criar conta
              </ButtonLink>
            </>
          )}
        </div>
      </ContentContainer>
    </header>
  );
}
