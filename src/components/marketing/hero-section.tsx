import { NexoraWorkspacePreview } from "@/components/marketing/workspace-preview";
import { MotionReveal } from "@/components/motion/reveal";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";
import { ButtonLink } from "@/components/ui/button";
import { GlassSurface } from "@/components/ui/glass-surface";

const HERO_CAPABILITIES: readonly {
  title: string;
  subtitle: string;
  icon: AnimatedIconName;
}[] = [
  {
    title: "5 Tiers",
    subtitle: "Structured Academy",
    icon: "graduation-cap",
  },
  {
    title: "4 Scopes",
    subtitle: "Isolated Memory",
    icon: "layers",
  },
  {
    title: "Adaptive",
    subtitle: "Prompt Coach",
    icon: "sparkles",
  },
];

export function HeroSection() {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="nx-hero-stage relative overflow-hidden border-b border-nx-border py-10 sm:py-14 lg:flex lg:min-h-[820px] lg:items-center lg:py-20"
    >
      {/* Subtle translucent light ribbons behind workspace (CSS/SVG only, no neon orb) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 720"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="nx-ribbon-a" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--nx-accent)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--nx-accent)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--nx-accent)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="nx-ribbon-b" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--nx-accent)" stopOpacity="0" />
            <stop offset="55%" stopColor="var(--nx-accent)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--nx-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-80 650 C 320 560, 560 660, 920 580 C 1180 520, 1340 420, 1520 260"
          stroke="url(#nx-ribbon-a)"
          strokeWidth="2.5"
        />
        <path
          d="M420 710 C 680 620, 940 680, 1260 540 C 1380 485, 1460 390, 1540 210"
          stroke="url(#nx-ribbon-b)"
          strokeWidth="44"
          strokeLinecap="round"
        />
        <path
          d="M480 40 C 660 220, 960 140, 1460 360"
          stroke="url(#nx-ribbon-b)"
          strokeWidth="1.5"
        />
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          <MotionReveal immediate className="flex flex-col gap-5 lg:col-span-5">
            <GlassSurface
              variant="pill"
              as="div"
              className="inline-flex items-center gap-2 self-start rounded-full px-3.5 py-1.5 text-xs font-medium text-nx-text-primary"
            >
              <AnimatedIcon
                name="sparkles"
                size={14}
                className="text-nx-accent"
              />
              <span>A New Way to Work with AI</span>
            </GlassSurface>

            <h1
              id="hero-heading"
              className="font-heading text-[2.5rem] font-bold tracking-[-0.03em] text-nx-text-primary leading-[1.04] sm:text-5xl lg:text-[3.75rem]"
            >
              Work with AI.
              <br />
              <span className="relative inline-block italic font-semibold text-nx-accent">
                <span>Grow</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 132 14"
                  fill="none"
                  className="absolute -bottom-1.5 left-0 h-3 w-full"
                >
                  <path
                    d="M3 10.5C38 3 92 2.5 129 8.5"
                    stroke="currentColor"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{" "}
              with AI.
            </h1>

            <p className="max-w-md text-base leading-relaxed text-nx-text-secondary sm:text-[1.0625rem]">
              An adaptive AI workspace that understands your goals, improves
              your prompts and helps you learn, create and build faster.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ButtonLink
                href="#get-started"
                variant="primary"
                size="lg"
                className="nx-accent-glow rounded-full px-6 font-semibold"
              >
                <span>Start for Free</span>
                <AnimatedIcon name="arrow-up-right" size={16} />
              </ButtonLink>

              <ButtonLink
                href="#workspace"
                variant="secondary"
                size="lg"
                className="nx-glass-pill rounded-full px-5"
              >
                <AnimatedIcon
                  name="play"
                  size={15}
                  className="text-nx-accent"
                />
                <span>Watch Demo</span>
                <span className="font-mono text-xs text-nx-text-secondary">
                  Preview
                </span>
              </ButtonLink>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-nx-border/70 pt-5 sm:max-w-md">
              {HERO_CAPABILITIES.map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <AnimatedIcon
                    name={item.icon}
                    size={16}
                    className="mt-0.5 text-nx-accent"
                  />
                  <div className="min-w-0">
                    <div className="font-heading text-sm font-semibold text-nx-text-primary sm:text-base">
                      {item.title}
                    </div>
                    <div className="text-[11px] leading-tight text-nx-text-secondary">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </MotionReveal>

          <MotionReveal immediate className="relative lg:col-span-7 lg:pl-3">
            <NexoraWorkspacePreview
              mode="responsive"
              interactive
              elevatedPerspective
            />
            {/* Soft contact / floor reflection glow */}
            <div
              aria-hidden="true"
              className="mx-auto mt-6 hidden h-5 w-4/5 rounded-full bg-nx-accent/28 blur-xl lg:block"
            />
            <div
              aria-hidden="true"
              className="mx-auto -mt-2 hidden h-px w-4/5 bg-gradient-to-r from-transparent via-nx-accent/60 to-transparent lg:block"
            />
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
