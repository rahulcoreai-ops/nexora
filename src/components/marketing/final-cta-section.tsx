import { MotionReveal } from "@/components/motion/reveal";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionCTA } from "@/components/ui/section-cta";
import { SectionHeading } from "@/components/ui/section-heading";

export function FinalCtaSection() {
  return (
    <section
      id="get-started"
      data-river-stage="continuation"
      aria-labelledby="final-cta-heading"
      className="border-b border-nx-border/70 py-14 sm:py-20"
    >
      <Container>
        <MotionReveal>
          <Card
            variant="elevated"
            className="nx-glass-panel flex flex-col items-start justify-between gap-6 p-6 sm:p-10 lg:flex-row lg:items-center"
          >
            <SectionHeading
              id="final-cta-heading"
              eyebrow="Get Started"
              heading="Build better with AI. Become better at AI."
              description="Start with your ideas. Grow your skills. Build your next possibility with NEXORA."
            />
            <SectionCTA
              primaryLabel="Start for Free"
              primaryHref="#workspace"
              secondaryLabel="Explore Playground"
              secondaryHref="#playground"
              className="shrink-0"
            />
          </Card>
        </MotionReveal>
      </Container>
    </section>
  );
}
