// Made by Hexo
import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";

type LogoProps = {
  to?: string;
  variant?: "dark" | "light";
  className?: string;
  label?: string;
};

/** Fastwork wordmark used in headers and authentication screens. */
export function Logo({
  to = "/",
  variant = "dark",
  className,
  label = "Página inicial do Fastwork",
}: LogoProps) {
  const isLight = variant === "light";

  return (
    <Link
      to={to}
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label={label}
    >
      <img
        src="/logo.png"
        alt="Fastwork logo"
        className="h-9 w-9 object-contain"
        aria-hidden="true"
      />
      <span
        className={cn(
          "font-display text-xl font-bold tracking-tight",
          isLight ? "text-white" : "text-foreground",
        )}
      >
        Fast
        <span className={isLight ? "text-brand" : "text-link"}>work</span>
      </span>
    </Link>
  );
}
