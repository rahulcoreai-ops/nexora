"use client";

import Link from "next/link";
import { useSyncExternalStore, type MouseEvent } from "react";
import { useReducedMotion } from "motion/react";
import { useAuthModal } from "@/components/auth/auth-modal-provider";
import { MotionReveal } from "@/components/motion/reveal";
import { EcosystemShowcase } from "@/components/marketing/ecosystem-showcase";
import { dispatchRiverPulse } from "@/components/river/river-pulse";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Container } from "@/components/ui/container";

const subscribeReduced = (cb: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const getReducedSnapshot = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export function FinalCtaSection() {
  const { openAuthModal } = useAuthModal();
  const hookReduced = Boolean(useReducedMotion());
  const mediaReduced = useSyncExternalStore(
    subscribeReduced,
    getReducedSnapshot,
    () => false,
  );
  const prefersReducedMotion = hookReduced || mediaReduced;

  const handleAnchorScroll = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!href.startsWith("#") || typeof document === "undefined") return;
    const targetId = href.slice(1);
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    event.preventDefault();
    dispatchRiverPulse("continuation", 0.75);

    try {
      window.history.pushState(null, "", href);
    } catch {
      // Ignore history restrictions in constrained contexts
    }

    const headerHeight =
      document.querySelector("header")?.getBoundingClientRect().height ?? 78;
    const clearance = Math.max(92, Math.round(headerHeight + 16));
    const destination = Math.max(
      0,
      Math.round(targetEl.getBoundingClientRect().top + window.scrollY - clearance),
    );
    window.scrollTo({
      top: destination,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="get-started"
      data-river-stage="continuation"
      aria-labelledby="final-cta-heading"
      className="relative scroll-mt-24 border-b border-nx-border/70 py-8 sm:py-10 lg:py-11"
    >
      <Container>
        <MotionReveal>
          <div className="nx-get-started-shell relative overflow-hidden rounded-[22px] p-5 sm:p-7 lg:px-10 lg:py-7">
          <div className="relative z-10 grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-8">
            {/* Left Editorial Column + Compact Identity Strip */}
            <div className="flex flex-col justify-center gap-5 lg:col-span-5">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-nx-accent">
                    Get Started
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-px w-16 bg-gradient-to-r from-nx-accent/55 to-transparent"
                  />
                </div>

                <h2
                  id="final-cta-heading"
                  className="font-heading text-[2rem] font-semibold leading-[1.06] tracking-[-0.03em] text-nx-text-primary sm:text-[2.35rem] xl:text-[2.65rem]"
                >
                  Build better with AI.
                  <span className="block text-nx-accent">
                    Become better at AI.
                  </span>
                </h2>

                <p className="max-w-md text-[14px] leading-[1.56] text-nx-text-secondary sm:text-[0.96rem]">
                  Start with your ideas. Grow your skills. Build your next
                  possibility with NEXORA.
                </p>
              </div>

              {/* Platform Identity Strip */}
              <div
                data-testid="get-started-identity-strip"
                className="nx-glass-pill inline-flex w-fit max-w-full flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-2xl border border-nx-border-strong/75 px-3.5 py-2 text-[11.5px] text-nx-text-primary sm:rounded-full"
              >
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <AnimatedIcon
                    name="layers"
                    size={13}
                    animated={false}
                    className="shrink-0 text-nx-accent"
                  />
                  <span>One adaptive AI workspace</span>
                </span>
                <span
                  aria-hidden="true"
                  className="hidden h-3 w-px bg-nx-border-strong sm:inline-block"
                />
                <span className="inline-flex flex-wrap items-center gap-2 text-nx-text-secondary">
                  <span>
                    <span aria-hidden="true" className="mr-1 text-nx-accent">
                      •
                    </span>
                    Build
                  </span>
                  <span>
                    <span aria-hidden="true" className="mr-1 text-nx-accent">
                      •
                    </span>
                    Learn
                  </span>
                  <span>
                    <span aria-hidden="true" className="mr-1 text-nx-accent">
                      •
                    </span>
                    Create
                  </span>
                  <span>
                    <span aria-hidden="true" className="mr-1 text-nx-accent">
                      •
                    </span>
                    Reuse
                  </span>
                </span>
              </div>
            </div>

            {/* Right Column: Five-Identity Orbital Showcase + Compact CTAs */}
            <div className="flex flex-col items-center gap-5 lg:col-span-7">
              <EcosystemShowcase
                prefersReducedMotion={prefersReducedMotion}
                onNavigateAnchor={handleAnchorScroll}
              />

              {/* Dual Prominent CTA Actions */}
              <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
                <Link
                  href="/auth/sign-up"
                  onClick={(e) => {
                    e.preventDefault();
                    openAuthModal({ mode: "sign-up" });
                  }}
                  className="inline-flex min-h-[42px] min-w-[164px] items-center justify-center gap-2 rounded-full border border-transparent bg-nx-accent px-6 py-2 text-[13.5px] font-semibold text-nx-accent-contrast no-underline shadow-[0_0_24px_-6px_var(--nx-accent-glow)] transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-nx-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                >
                  <span>Start for Free</span>
                  <AnimatedIcon
                    name="arrow-up-right"
                    size={15}
                    animated={false}
                  />
                </Link>

                <Link
                  href="#playground"
                  onClick={(e) => handleAnchorScroll(e, "#playground")}
                  className="nx-glass-pill inline-flex min-h-[42px] min-w-[182px] items-center justify-center gap-2 rounded-full border border-nx-border-strong/80 px-6 py-2 text-[13.5px] font-medium text-nx-text-primary no-underline transition-[border-color,transform,background-color] duration-200 hover:-translate-y-0.5 hover:border-nx-accent/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                >
                  <span>Explore Playground</span>
                  <AnimatedIcon
                    name="arrow-up-right"
                    size={15}
                    animated={false}
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
        </MotionReveal>
      </Container>
    </section>
  );
}
