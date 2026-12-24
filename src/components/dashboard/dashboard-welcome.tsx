"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { RiverOfIntelligenceCanvas } from "@/components/river/river-canvas";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";

interface DashboardWelcomeProps {
  onSelectSuggestion: (promptText: string) => void;
}

const FEATURE_CARDS: readonly {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: AnimatedIconName;
}[] = [
  {
    id: "ai-workspace",
    title: "AI Workspace",
    description: "Create and build with AI tools.",
    href: "/dashboard/workspace",
    icon: "layers",
  },
  {
    id: "prompt-playground",
    title: "Prompt Playground",
    description: "Test, refine and improve prompts.",
    href: "/dashboard/playground",
    icon: "play",
  },
  {
    id: "academy",
    title: "Academy",
    description: "Learn prompt engineering & AI.",
    href: "/dashboard/academy",
    icon: "graduation-cap",
  },
  {
    id: "prompt-library",
    title: "Prompt Library",
    description: "Discover and reuse proven prompts.",
    href: "/dashboard/library",
    icon: "book-open",
  },
] as const;

const PRIMARY_SUGGESTIONS: readonly {
  label: string;
  prompt: string;
  icon: AnimatedIconName;
}[] = [
  {
    label: "Write a blog with AI",
    prompt: "Help me structure and draft a technical blog post on ",
    icon: "sparkles",
  },
  {
    label: "Explain a concept",
    prompt: "Explain this concept clearly with a practical example: ",
    icon: "message-circle-more",
  },
  {
    label: "Generate an image",
    prompt: "Create a detailed visual prompt specification for ",
    icon: "layers",
  },
  {
    label: "Analyze a dataset",
    prompt: "Help me outline an exploratory analysis plan for ",
    icon: "sliders",
  },
] as const;

const EXTRA_SUGGESTIONS: readonly {
  label: string;
  prompt: string;
  icon: AnimatedIconName;
}[] = [
  {
    label: "Refactor code",
    prompt: "Review and refactor this function for clarity and edge cases: ",
    icon: "terminal",
  },
  {
    label: "Create a study plan",
    prompt: "Build a structured 4-week study plan for ",
    icon: "graduation-cap",
  },
] as const;

export function DashboardWelcome({
  onSelectSuggestion,
}: DashboardWelcomeProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [showMoreSuggestions, setShowMoreSuggestions] = useState(false);

  return (
    <div
      data-testid="dashboard-welcome"
      className="relative flex flex-1 flex-col items-center justify-start overflow-y-auto px-4 py-6 sm:px-6 lg:justify-center lg:px-10"
    >
      {/* Existing Shared River of Intelligence Wave Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-60"
      >
        <RiverOfIntelligenceCanvas />
        <div className="absolute inset-0 bg-gradient-to-b from-nx-bg/75 via-transparent to-nx-bg/90" />
      </div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
        }
        className="relative z-10 flex w-full max-w-[920px] flex-col items-center text-center"
      >
        {/* Welcome Pill */}
        <div className="nx-glass-pill inline-flex items-center gap-2 rounded-full border border-nx-accent/30 px-3.5 py-1.5 text-[11.5px] font-medium text-nx-text-primary">
          <AnimatedIcon
            name="sparkles"
            size={13}
            animated={false}
            className="text-nx-accent"
          />
          <span>Welcome to NEXORA</span>
        </div>

        {/* Main Headline */}
        <h1 className="mt-4 font-heading text-[2rem] font-semibold leading-[1.12] tracking-[-0.03em] text-nx-text-primary sm:text-[2.6rem] lg:text-[2.9rem]">
          How can I <span className="text-nx-accent">help you</span> today?
        </h1>

        <p className="mt-2.5 max-w-[520px] text-[13.5px] leading-[1.55] text-nx-text-secondary sm:text-[14.5px]">
          Create, learn, experiment and build with adaptive AI.
        </p>

        {/* 4 Product Feature Cards */}
        <div
          data-testid="dashboard-feature-cards"
          className="mt-7 grid w-full grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4"
        >
          {FEATURE_CARDS.map((card) => (
            <Link
              key={card.id}
              href={card.href}
              data-testid={`dashboard-feature-${card.id}`}
              className="nx-auth-card-glass group flex flex-col justify-between rounded-2xl p-4 text-left transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-nx-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
            >
              <div>
                <span className="inline-flex size-9 items-center justify-center rounded-xl border border-nx-accent/30 bg-nx-accent/10 text-nx-accent">
                  <AnimatedIcon name={card.icon} size={17} animated={false} />
                </span>
                <h2 className="mt-3 font-heading text-[14.5px] font-semibold text-nx-text-primary">
                  {card.title}
                </h2>
                <p className="mt-1 text-[12px] leading-[1.45] text-nx-text-secondary">
                  {card.description}
                </p>
              </div>

              <div className="mt-3 flex justify-end">
                <span className="inline-flex size-7 items-center justify-center rounded-full border border-nx-accent/40 bg-nx-accent/10 text-nx-accent transition-colors group-hover:bg-nx-accent group-hover:text-nx-accent-contrast">
                  <AnimatedIcon name="arrow-right" size={13.5} animated={false} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Prompt Suggestions */}
        <div
          data-testid="dashboard-suggestions"
          className="mt-5 flex flex-wrap items-center justify-center gap-2"
        >
          {PRIMARY_SUGGESTIONS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectSuggestion(item.prompt)}
              className="nx-glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-nx-border-strong/80 px-3.5 py-1.5 text-[12px] font-medium text-nx-text-primary transition-colors hover:border-nx-accent/60 hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-nx-accent"
            >
              <AnimatedIcon
                name={item.icon}
                size={13}
                animated={false}
                className="text-nx-accent"
              />
              <span>{item.label}</span>
            </button>
          ))}

          {showMoreSuggestions
            ? EXTRA_SUGGESTIONS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onSelectSuggestion(item.prompt)}
                  className="nx-glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-nx-border-strong/80 px-3.5 py-1.5 text-[12px] font-medium text-nx-text-primary transition-colors hover:border-nx-accent/60 hover:text-nx-accent"
                >
                  <AnimatedIcon
                    name={item.icon}
                    size={13}
                    animated={false}
                    className="text-nx-accent"
                  />
                  <span>{item.label}</span>
                </button>
              ))
            : null}

          <button
            type="button"
            onClick={() => setShowMoreSuggestions((v) => !v)}
            aria-expanded={showMoreSuggestions}
            className="nx-glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-nx-border-strong/80 px-3.5 py-1.5 text-[12px] font-medium text-nx-text-secondary transition-colors hover:border-nx-accent/60 hover:text-nx-text-primary"
          >
            <AnimatedIcon name="layers" size={13} animated={false} />
            <span>{showMoreSuggestions ? "Less" : "More"}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
