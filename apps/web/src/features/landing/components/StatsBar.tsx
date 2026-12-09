import { ContentContainer } from "../../../components/layout/ContentContainer";
import { landingStats } from "../data";

type Stat = { value: string; label: string };

/** Compact proof bar directly under the hero. */
export function StatsBar() {
  return (
    <section className="border-b border-border/50 bg-card">
      <ContentContainer className="grid gap-6 py-10 sm:grid-cols-3">
        {landingStats.length > 0 ? landingStats.map((stat: Stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-3xl font-bold tabular-nums text-foreground sm:text-4xl">
              {stat.value}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        )) : (
          <div className="col-span-3 text-center text-sm text-muted-foreground">
            <p>Confira nossa plataforma e descubra os benefícios!</p>
          </div>
        )}
      </ContentContainer>
    </section>
  );
}
