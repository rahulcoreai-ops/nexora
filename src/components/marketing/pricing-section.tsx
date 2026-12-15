import { MotionReveal } from "@/components/motion/reveal";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { PLAN_CATALOG } from "@/config/site";

export function PricingSection() {
  return (
    <section
      id="pricing"
      data-river-stage="clarity"
      aria-labelledby="pricing-heading"
      className="border-b border-nx-border/70 bg-nx-bg-secondary/55 py-14 sm:py-20"
    >
      <Container>
        <MotionReveal className="space-y-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <SectionHeading
              id="pricing-heading"
              eyebrow="Launch Plans"
              heading="Real value on Free Explorer, expandable when you need more"
              description="Plans, quotas, and entitlements are designed to be server-configurable—never hardcoded to deceptive promises."
            />
            <Badge variant="neutral" className="self-start lg:self-auto">
              Usage limits apply · Configurable entitlements
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {PLAN_CATALOG.map((plan) => (
              <Card
                key={plan.id}
                variant={plan.featured ? "elevated" : "default"}
                className={`flex flex-col justify-between gap-6 ${
                  plan.featured ? "nx-glass-panel border-nx-accent/55" : ""
                }`}
              >
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-heading text-2xl font-semibold text-nx-text-primary">
                      {plan.name}
                    </h3>
                    <Badge variant={plan.featured ? "accent" : "neutral"}>
                      {plan.badge}
                    </Badge>
                  </div>

                  <p className="text-sm leading-relaxed text-nx-text-secondary sm:text-base">
                    {plan.summary}
                  </p>

                  <div className="rounded-xl border border-nx-border bg-nx-bg-secondary/70 px-3.5 py-2.5 font-mono text-xs text-nx-text-secondary">
                    {plan.usageNote}
                  </div>

                  <ul className="space-y-2.5">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm text-nx-text-primary"
                      >
                        <AnimatedIcon
                          name="check"
                          size={16}
                          className="mt-0.5 text-nx-accent"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <ButtonLink
                  href={plan.ctaHref}
                  variant={plan.featured ? "primary" : "secondary"}
                  size="lg"
                  className="w-full"
                >
                  <span>{plan.ctaLabel}</span>
                  <AnimatedIcon name="arrow-up-right" size={16} />
                </ButtonLink>
              </Card>
            ))}
          </div>
        </MotionReveal>
      </Container>
    </section>
  );
}
