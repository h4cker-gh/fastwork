import { cn } from "../../../lib/cn";

type StatusPillProps = {
  label: string;
  className?: string;
};

/** Small status pill shared by contract lists, detail, and messages. */
export function StatusPill({ label, className }: StatusPillProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        className,
      )}
    >
      {label}
    </span>
  );
}
