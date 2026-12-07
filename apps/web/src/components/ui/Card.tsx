import type React from "react";
import { cn } from "../../lib/cn";

type CardProps = {
  children: React.ReactNode;
  className?: string;
};

function Card({ children, className }: CardProps) {
  return (
    <div className={cn("rounded-xl border border-border bg-card text-card-foreground shadow-sm", className)}>
      {children}
    </div>
  );
}

type CardHeaderProps = {
  children: React.ReactNode;
  className?: string;
};

function CardHeader({ children, className }: CardHeaderProps) {
  return <div className={cn("p-6 pb-4", className)}>{children}</div>;
}

type CardTitleProps = {
  children: React.ReactNode;
  className?: string;
};

function CardTitle({ children, className }: CardTitleProps) {
  return <h3 className={cn("font-semibold leading-none tracking-tight", className)}>{children}</h3>;
}

type CardContentProps = {
  children: React.ReactNode;
  className?: string;
};

function CardContent({ children, className }: CardContentProps) {
  return <div className={cn("p-6 pt-0", className)}>{children}</div>;
}

export { Card, CardHeader, CardTitle, CardContent };
