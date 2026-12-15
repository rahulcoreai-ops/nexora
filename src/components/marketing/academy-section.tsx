"use client";

import { useState } from "react";
import { MotionReveal } from "@/components/motion/reveal";
import { dispatchRiverPulse } from "@/components/river/river-pulse";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ACADEMY_TIERS } from "@/config/site";

export function AcademySection() {
  const [selectedTierId, setSelectedTierId] = useState<string>(
    ACADEMY_TIERS[0].id,
  );

  const activeTier =
    ACADEMY_TIERS.find((tier) => tier.id === selectedTierId) ?? ACADEMY_TIERS[0];

  return (
    <section
      id="academy"
      data-river-stage="application"
      aria-labelledby="academy-heading"
      className="border-b border-nx-border/70 py-14 sm:py-20"
    >
      <Container>
        <MotionReveal className="space-y-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <SectionHeading
              id="academy-heading"
              eyebrow="Prompt Engineering Academy"
              heading="Five structured stages from clear briefs to AI system design"
              description="Learn through practical challenges, guided prompt exercises, short diagnostic quizzes, and rubric-verified milestones."
            />
            <Badge variant="neutral" className="self-start lg:self-auto">
              <AnimatedIcon name="graduation-cap" size={14} />
              <span>Skill-based progress · No unverified certificates</span>
            </Badge>
          </div>

          <div
            role="tablist"
            aria-label="Prompt Engineering Academy tiers"
            className="flex flex-wrap gap-2"
          >
            {ACADEMY_TIERS.map((tier, index) => {
              const selected = tier.id === activeTier.id;
              return (
                <button
                  key={tier.id}
                  id={`academy-tab-${tier.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`academy-panel-${tier.id}`}
                  onClick={() => {
                    setSelectedTierId(tier.id);
                    dispatchRiverPulse("application", 0.65);
                  }}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${
                    selected
                      ? "border-nx-accent bg-nx-accent text-nx-accent-contrast"
                      : "border-nx-border bg-nx-surface text-nx-text-secondary hover:border-nx-border-strong hover:text-nx-text-primary"
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-80">
                    0{index + 1}
                  </span>
                  <span>{tier.level}</span>
                </button>
              );
            })}
          </div>

          <Card
            id={`academy-panel-${activeTier.id}`}
            role="tabpanel"
            aria-labelledby={`academy-tab-${activeTier.id}`}
            variant="elevated"
            className="nx-glass-panel space-y-6"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-nx-border pb-4 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-heading text-xl font-semibold text-nx-text-primary">
                    {activeTier.level} Track
                  </span>
                  <Badge variant="accent">Illustrative Progress</Badge>
                </div>
                <p className="text-sm text-nx-text-secondary">{activeTier.focus}</p>
              </div>
              <div className="w-full max-w-xs space-y-1.5">
                <div className="flex items-center justify-between font-mono text-xs text-nx-text-secondary">
                  <span>Track Readiness</span>
                  <span className="text-nx-accent">
                    {activeTier.progressPercent}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={activeTier.progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${activeTier.level} track progress`}
                  className="h-2 w-full overflow-hidden rounded-full bg-nx-surface"
                >
                  <div
                    className="h-full rounded-full bg-nx-accent transition-[width] duration-200"
                    style={{ width: `${activeTier.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-nx-border bg-nx-surface p-4 space-y-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-nx-accent">
                  Practical Challenge
                </span>
                <p className="text-sm leading-relaxed text-nx-text-primary">
                  {activeTier.challenge}
                </p>
              </div>

              <div className="rounded-xl border border-nx-border bg-nx-surface p-4 space-y-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-nx-accent">
                  Prompt Exercise
                </span>
                <p className="text-sm leading-relaxed text-nx-text-primary">
                  {activeTier.exercise}
                </p>
              </div>

              <div className="rounded-xl border border-nx-border bg-nx-surface p-4 space-y-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-nx-accent">
                  Quiz Check
                </span>
                <p className="text-sm leading-relaxed text-nx-text-primary">
                  {activeTier.quizSample}
                </p>
              </div>

              <div className="rounded-xl border border-nx-border bg-nx-surface p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-nx-accent">
                    Milestone
                  </span>
                  <AnimatedIcon name="book-open-check" size={15} className="text-nx-accent" />
                </div>
                <p className="text-sm leading-relaxed text-nx-text-primary">
                  {activeTier.milestone}
                </p>
              </div>
            </div>
          </Card>
        </MotionReveal>
      </Container>
    </section>
  );
}
