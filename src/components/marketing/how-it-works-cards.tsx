"use client";

import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { dispatchRiverPulse } from "@/components/river/river-pulse";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";

interface StepCardShellProps {
  step: string;
  title: string;
  description: string;
  icon: AnimatedIconName;
  index: number;
  children: ReactNode;
}

function StepCardShell({
  step,
  title,
  description,
  icon,
  index,
  children,
}: StepCardShellProps) {
  const prefersReducedMotion = useReducedMotion();

  const content = (
    <article
      data-testid={`workflow-step-${step}`}
      className="nx-workflow-card group flex h-full flex-col justify-between rounded-[22px] p-5 sm:p-6 lg:min-h-[392px]"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs font-medium tracking-[0.09em] text-nx-accent">
            STEP {step}
          </span>
          <span
            aria-hidden="true"
            className="nx-glass-pill inline-flex size-10 items-center justify-center rounded-xl text-nx-text-secondary transition-colors duration-200 group-hover:border-nx-accent/45 group-hover:text-nx-accent"
          >
            <AnimatedIcon name={icon} size={17} />
          </span>
        </div>

        <h3 className="font-heading text-[1.125rem] font-semibold leading-[1.24] tracking-[-0.015em] text-nx-text-primary xl:text-[1.1875rem]">
          {title}
        </h3>

        <p className="text-[13px] leading-[1.48] text-nx-text-secondary sm:text-[13.5px]">
          {description}
        </p>
      </div>

      <div className="mt-5 pt-1">{children}</div>
    </article>
  );

  if (prefersReducedMotion) {
    return content;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }}
      className="h-full"
    >
      {content}
    </motion.div>
  );
}

function SolidCheckDot() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-nx-accent text-nx-accent-contrast"
    >
      <svg viewBox="0 0 12 12" fill="none" className="size-2.5">
        <path
          d="M2.5 6.2L4.9 8.6L9.5 3.6"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function SubtleProcessingSpinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-dashed border-nx-text-secondary/80 border-t-nx-accent motion-reduce:animate-none"
    />
  );
}

function MobileTimelineConnector() {
  return (
    <div
      aria-hidden="true"
      data-testid="mobile-workflow-connector"
      className="flex flex-col items-center py-2 md:hidden"
    >
      <span className="h-3.5 w-[1.5px] bg-gradient-to-b from-nx-accent/35 to-nx-accent/85" />
      <span className="nx-progress-node size-2.5 rounded-full bg-nx-accent ring-1 ring-white/30" />
      <span className="h-3.5 w-[1.5px] bg-gradient-to-b from-nx-accent/85 to-nx-accent/35" />
    </div>
  );
}

export function HowItWorksCards() {
  const [demoExecuted, setDemoExecuted] = useState(false);

  return (
    <div className="grid grid-cols-1 gap-1 md:grid-cols-2 md:gap-4 lg:grid-cols-4 lg:gap-5">
      {/* STEP 01 — User Intent */}
      <div>
        <StepCardShell
          step="01"
          title="Tell NEXORA what you want"
          description="Start with your goal, idea or problem. You do not need to know how to write the perfect prompt."
          icon="terminal"
          index={0}
        >
          <div
            role="group"
            aria-label="Example initial prompt input (preview)"
            className="nx-workflow-prompt-input flex min-h-[76px] items-center gap-3.5 rounded-2xl px-4 py-3.5"
          >
            <span
              aria-hidden="true"
              className="inline-flex shrink-0 items-center justify-center text-nx-text-secondary"
            >
              <AnimatedIcon name="plus" size={16} animated={false} />
            </span>
            <p className="text-[13px] font-medium leading-snug text-nx-text-primary sm:text-[13.5px]">
              Build a modern portfolio website for me
              <span
                aria-hidden="true"
                className="nx-caret ml-1 inline-block h-4 w-[2px] align-middle bg-nx-accent"
              />
            </p>
          </div>
        </StepCardShell>
        <MobileTimelineConnector />
      </div>

      {/* STEP 02 — Requirement Discovery */}
      <div>
        <StepCardShell
          step="02"
          title="NEXORA understands your requirements"
          description="It identifies the goal, audience, constraints and missing details, asking focused questions when necessary."
          icon="layers"
          index={1}
        >
          <div
            data-testid="workflow-discovery-checklist"
            className="nx-workflow-inner divide-y divide-nx-border/75 rounded-2xl px-3.5 py-1"
          >
            <div className="flex items-center gap-2.5 py-2.5 text-xs">
              <SolidCheckDot />
              <p className="min-w-0 truncate text-nx-text-secondary">
                <strong className="font-semibold text-nx-text-primary">
                  Goal:
                </strong>{" "}
                Portfolio website
              </p>
            </div>
            <div className="flex items-center gap-2.5 py-2.5 text-xs">
              <SolidCheckDot />
              <p className="min-w-0 truncate text-nx-text-secondary">
                <strong className="font-semibold text-nx-text-primary">
                  Audience:
                </strong>{" "}
                Recruiters, clients
              </p>
            </div>
            <div className="flex items-center gap-2.5 py-2.5 text-xs">
              <SubtleProcessingSpinner />
              <p className="min-w-0 truncate text-nx-text-secondary">
                <strong className="font-semibold text-nx-text-primary">
                  Constraints:
                </strong>{" "}
                <span data-testid="workflow-active-processing">Identifying...</span>
              </p>
            </div>
          </div>
        </StepCardShell>
        <MobileTimelineConnector />
      </div>

      {/* STEP 03 — Prompt Refinement */}
      <div>
        <StepCardShell
          step="03"
          title="NEXORA improves your prompt"
          description="It structures your instructions, adds relevant context and makes the expected output clearer."
          icon="sparkles"
          index={2}
        >
          <div className="space-y-2.5">
            <div className="nx-workflow-inner rounded-xl px-3.5 py-2.5">
              <span className="inline-block rounded-full border border-nx-border-strong bg-nx-surface-elevated/80 px-2.5 py-0.5 text-[10px] font-medium text-nx-text-secondary">
                Before
              </span>
              <p className="mt-1.5 text-xs leading-snug text-nx-text-secondary">
                Make a portfolio website.
              </p>
            </div>

            <div className="nx-workflow-after rounded-xl px-3.5 py-3 transition-transform duration-300 group-hover:translate-y-[-1px] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-nx-accent px-2.5 py-0.5 text-[10px] font-semibold text-nx-accent-contrast">
                <span>After</span>
                <AnimatedIcon name="sparkles" size={11} animated={false} />
              </span>
              <p className="mt-1.5 text-xs leading-[1.45] text-nx-text-primary">
                Create a modern, responsive portfolio website with project
                showcase, about, and contact sections.
              </p>
            </div>
          </div>
        </StepCardShell>
        <MobileTimelineConnector />
      </div>

      {/* STEP 04 — Review and Execution */}
      <div>
        <StepCardShell
          step="04"
          title="You review, refine and execute"
          description="Review the proposed direction, make adjustments and move forward with a more reliable workflow."
          icon="check"
          index={3}
        >
          <div className="nx-workflow-inner rounded-2xl p-2.5">
            <div className="divide-y divide-nx-border/75 px-1.5">
              <div className="flex items-center justify-between gap-2 py-2 text-xs text-nx-text-primary">
                <span className="flex items-center gap-2.5">
                  <AnimatedIcon
                    name="eye"
                    size={14}
                    animated={false}
                    className="text-nx-text-secondary"
                  />
                  <span>Review proposal</span>
                </span>
                <AnimatedIcon
                  name="check"
                  size={13}
                  animated={false}
                  className="text-nx-accent"
                />
              </div>

              <div className="flex items-center justify-between gap-2 py-2 text-xs text-nx-text-primary">
                <span className="flex items-center gap-2.5">
                  <AnimatedIcon
                    name="pencil"
                    size={14}
                    animated={false}
                    className="text-nx-text-secondary"
                  />
                  <span>Refine (optional)</span>
                </span>
                <AnimatedIcon
                  name="check"
                  size={13}
                  animated={false}
                  className="text-nx-accent"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setDemoExecuted((prev) => !prev);
                dispatchRiverPulse("distribution", 0.95);
              }}
              aria-pressed={demoExecuted}
              aria-label="Execute workflow demonstration (preview only)"
              className="nx-accent-glow mt-2 flex min-h-10 w-full items-center justify-between rounded-xl bg-nx-accent px-3.5 py-2 text-xs font-semibold text-nx-accent-contrast transition-[background-color,transform] duration-200 hover:bg-nx-accent-hover active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent motion-reduce:transition-none"
            >
              <span className="flex items-center gap-2">
                <AnimatedIcon name="rocket" size={14} />
                <span>{demoExecuted ? "Demo queued" : "Execute"}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-medium opacity-75">
                  Demo
                </span>
                <AnimatedIcon name="arrow-right" size={14} />
              </span>
            </button>

            {demoExecuted ? (
              <span className="mt-1.5 block text-center font-mono text-[10px] text-nx-accent">
                Simulated preview only · no backend connected
              </span>
            ) : null}
          </div>
        </StepCardShell>
      </div>
    </div>
  );
}
