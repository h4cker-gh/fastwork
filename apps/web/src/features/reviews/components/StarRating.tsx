import { Star } from "lucide-react";
import { cn } from "../../../lib/cn";

type StarRatingProps = {
  rating: number;
  onChange?: (rating: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
};

const sizeClasses = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-7 w-7",
} as const;

/** Accessible star rating used for reading and writing contract reviews. */
export function StarRating({
  rating,
  onChange,
  readOnly = false,
  size = "md",
  className,
  label = "Avaliação",
}: StarRatingProps) {
  const stars = Array.from({ length: 5 }, (_, index) => index + 1);

  if (readOnly || !onChange) {
    return (
      <div
        className={cn("flex items-center gap-0.5", className)}
        role="img"
        aria-label={`${label}: ${rating} de 5 estrelas`}
      >
        {stars.map((value) => (
          <Star
            key={value}
            aria-hidden="true"
            className={cn(
              sizeClasses[size],
              value <= rating ? "fill-brand text-brand" : "text-muted-foreground/30",
            )}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-1", className)} role="group" aria-label={label}>
      {stars.map((value) => (
        <button
          key={value}
          type="button"
          aria-label={`${value} ${value === 1 ? "estrela" : "estrelas"}`}
          aria-pressed={value <= rating}
          onClick={() => onChange(value)}
          className="rounded-md text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Star
            aria-hidden="true"
            className={cn(
              sizeClasses[size],
              value <= rating ? "fill-brand text-brand" : "text-muted-foreground/30",
            )}
          />
        </button>
      ))}
    </div>
  );
}
