// Made by Hexo
import { Zap } from "lucide-react";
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
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-sm shadow-brand/30 ring-1 ring-brand/30">
        <Zap className="h-5 w-5" fill="currentColor" strokeWidth={0} aria-hidden="true" />
      </span>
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
