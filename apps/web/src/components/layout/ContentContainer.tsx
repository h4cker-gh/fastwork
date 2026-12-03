import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type ContentContainerProps = {
  children: ReactNode;
  className?: string;
};

/** Shared page width and responsive gutters for every authenticated and public screen. */
export function ContentContainer({ children, className }: ContentContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1800px] px-4 sm:px-6 lg:px-8 xl:px-12",
        className,
      )}
    >
      {children}
    </div>
  );
}
