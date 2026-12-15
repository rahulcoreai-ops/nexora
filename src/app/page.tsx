import { NavigationMenu } from "@/components/layout/navigation-menu";
import { AcademySection } from "@/components/marketing/academy-section";
import { AdaptiveIntelligenceSection } from "@/components/marketing/adaptive-intelligence-section";
import { DeviceShowcaseSection } from "@/components/marketing/device-showcase-section";
import { FinalCtaSection } from "@/components/marketing/final-cta-section";
import { HeroSection } from "@/components/marketing/hero-section";
import { HowItWorksSection } from "@/components/marketing/how-it-works-section";
import { PlaygroundSection } from "@/components/marketing/playground-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { SiteFooter } from "@/components/marketing/site-footer";
import { WorkspaceShowcaseSection } from "@/components/marketing/workspace-showcase-section";
import { RiverProvider } from "@/components/river/river-provider";
import { RiverRenderer } from "@/components/river/river-renderer";

export default function HomePage() {
  return (
    <RiverProvider>
      <div className="relative min-h-dvh bg-nx-bg text-nx-text-primary">
        <RiverRenderer />
        <NavigationMenu />
        <main className="relative z-10">
          <HeroSection />
          <HowItWorksSection />
          <AdaptiveIntelligenceSection />
          <WorkspaceShowcaseSection />
          <AcademySection />
          <PlaygroundSection />
          <DeviceShowcaseSection />
          <PricingSection />
          <FinalCtaSection />
        </main>
        <SiteFooter />
      </div>
    </RiverProvider>
  );
}
