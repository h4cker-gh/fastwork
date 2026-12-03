import { FeaturesGrid } from "../features/landing/components/FeaturesGrid";
import { FreelancerBenefits } from "../features/landing/components/FreelancerBenefits";
import { Hero } from "../features/landing/components/Hero";
import { HowItWorks } from "../features/landing/components/HowItWorks";
import { LandingFooter } from "../features/landing/components/LandingFooter";
import { LandingHeader } from "../features/landing/components/LandingHeader";
import { StatsBar } from "../features/landing/components/StatsBar";

/** Public landing page that explains the Fastwork flow. */
export function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />
      <main>
        <Hero />
        <StatsBar />
        <HowItWorks />
        <FreelancerBenefits />
        <FeaturesGrid />
      </main>
      <LandingFooter />
    </div>
  );
}
