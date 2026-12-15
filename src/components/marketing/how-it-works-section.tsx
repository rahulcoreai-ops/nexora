import { HowItWorksCards } from "@/components/marketing/how-it-works-cards";
import { MotionReveal } from "@/components/motion/reveal";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { GlassSurface } from "@/components/ui/glass-surface";

const WORKFLOW_NODES = ["01", "02", "03", "04"] as const;

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      data-river-stage="distribution"
      aria-labelledby="how-it-works-heading"
      className="nx-workflow-stage relative scroll-mt-24 overflow-hidden border-b border-nx-border/70 py-16 sm:py-20 lg:py-24"
    >
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <MotionReveal className="flex flex-col gap-8 lg:gap-9">
          {/* Header Row — left editorial title + right consented-context pill */}
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-8">
            <div className="max-w-3xl space-y-2.5 lg:flex-1">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-nx-accent sm:text-xs">
                How NEXORA Works
              </p>
              <h2
                id="how-it-works-heading"
                className="font-heading text-3xl font-bold leading-[1.12] tracking-[-0.025em] text-nx-text-primary sm:text-[2.125rem] xl:text-[2.45rem]"
              >
                From rough intent to reliable execution
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-nx-text-secondary sm:text-[15px]">
                Four deliberate steps turn unstructured requests into repeatable
                workflows—with transparent prompt reasoning at every turn.
              </p>
            </div>

            <GlassSurface
              variant="pill"
              as="div"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full px-4 py-2 text-xs font-medium text-nx-text-primary lg:mb-1 lg:self-end"
            >
              <AnimatedIcon
                name="shield-check"
                size={15}
                className="text-nx-text-secondary"
              />
              <span>Consented context, not silent model retraining</span>
            </GlassSurface>
          </div>

          {/* Connected Progress Line + 4 Cards */}
          <div>
            {/* Desktop horizontal connecting track precisely centered over each of the 4 grid columns */}
            <div
              aria-hidden="true"
              data-testid="desktop-workflow-progress-line"
              className="relative hidden lg:block"
            >
              {/* Single continuous chartreuse horizontal connector spanning centers of Card 01 to Card 04 */}
              <div
                className="absolute top-[7px] h-[1.5px] bg-gradient-to-r from-nx-accent/55 via-nx-accent to-nx-accent/55 shadow-[0_0_12px_var(--nx-accent-glow)]"
                style={{
                  left: "calc((100% - 3.75rem) / 8)",
                  right: "calc((100% - 3.75rem) / 8)",
                }}
              />

              <div className="grid grid-cols-4 gap-5">
                {WORKFLOW_NODES.map((step) => (
                  <div
                    key={step}
                    data-testid={`workflow-progress-node-${step}`}
                    className="flex flex-col items-center"
                  >
                    <span className="nx-progress-node relative z-10 size-3.5 rounded-full bg-nx-accent ring-1 ring-white/40" />
                    <span className="h-5 w-[1.5px] bg-gradient-to-b from-nx-accent/85 to-nx-accent/25" />
                  </div>
                ))}
              </div>
            </div>

            <HowItWorksCards />
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
