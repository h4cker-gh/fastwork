import { ContentContainer } from "../../../components/layout/ContentContainer";
import { landingStats } from "../data";

/** Compact proof bar directly under the hero. */
export function StatsBar() {
  return (
    <section className="border-b border-border/50 bg-card">
      <ContentContainer className="grid gap-6 py-10 sm:grid-cols-3">
        {landingStats.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-3xl font-bold tabular-nums text-foreground sm:text-4xl">
              {stat.value}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </ContentContainer>
    </section>
  );
}
