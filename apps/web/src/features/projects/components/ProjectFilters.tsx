import { cn } from "../../../lib/cn";
import { PROJECT_CATEGORIES } from "../data";

type ProjectFiltersProps = {
  value: string;
  onChange: (category: string) => void;
};

/** Wrapping category chips for the project browse page. */
export function ProjectFilters({ value, onChange }: ProjectFiltersProps) {
  return (
    <div
      className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1"
      role="group"
      aria-label="Filtrar projetos por categoria"
    >
      {PROJECT_CATEGORIES.map((category) => {
        const isActive = value === category;

        return (
          <button
            key={category}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(category)}
            className={cn(
              "shrink-0 snap-start whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive
                ? "bg-primary text-primary-foreground"
                : "bg-surface text-muted-foreground hover:bg-surface-hover hover:text-foreground",
            )}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
