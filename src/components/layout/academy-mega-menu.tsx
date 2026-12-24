"use client";

import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import { useReducedMotion } from "motion/react";
import { AcademyCardStack } from "@/components/marketing/academy-card-stack";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";
import { ACADEMY_DECK_CARDS, ACADEMY_TIERS } from "@/config/site";

interface AcademyMegaMenuProps {
  onNavigateAnchor: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
  onNavigateRoute: () => void;
}

interface AcademyResourceItem {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: AnimatedIconName;
  featured?: boolean;
  isRoute?: boolean;
}

const ACADEMY_RESOURCES: readonly AcademyResourceItem[] = [
  {
    id: "prompt-library",
    title: "Prompt Library",
    description: "Discover reusable, curated prompts",
    href: "/prompt-library",
    icon: "book-open",
    featured: true,
    isRoute: true,
  },
  {
    id: "practice-lab",
    title: "Practice Lab",
    description: "Compare prompt variants side-by-side",
    href: "#playground",
    icon: "code-xml",
  },
  {
    id: "projects",
    title: "Projects",
    description: "Build with scoped project context",
    href: "#workspace",
    icon: "layers",
  },
  {
    id: "milestones",
    title: "Milestones",
    description: "Validate skills with rubric checks",
    href: "#academy",
    icon: "graduation-cap",
  },
] as const;

export function AcademyMegaMenu({
  onNavigateAnchor,
  onNavigateRoute,
}: AcademyMegaMenuProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [deckIndex, setDeckIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || isHovered) return;
    const timer = window.setTimeout(() => {
      setDeckIndex((prev) => (prev + 1) % ACADEMY_DECK_CARDS.length);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [deckIndex, isHovered, prefersReducedMotion]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-6">
        {/* Column 1 — Academy Introduction */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-4 lg:border-r lg:border-nx-border/75 lg:pr-5">
          <div className="space-y-2.5">
            <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-nx-accent">
              Prompt Engineering Academy
            </p>
            <h3 className="font-heading text-[1.45rem] font-semibold leading-[1.15] tracking-[-0.025em] text-nx-text-primary">
              Learn. Practice. Master
              <span className="block italic text-nx-accent">
                Prompt Engineering.
              </span>
            </h3>
            <p className="text-[12.5px] leading-[1.5] text-nx-text-secondary">
              A structured, hands-on academy to go from basics to real-world AI
              mastery.
            </p>
          </div>

          {/* Compact 6-Card Academy Depth Stack */}
          <div className="rounded-2xl border border-nx-border/70 bg-nx-surface/55 px-2 py-2.5">
            <AcademyCardStack
              cards={ACADEMY_DECK_CARDS}
              activeIndex={deckIndex}
              onSelectCard={setDeckIndex}
              onHoverChange={setIsHovered}
              prefersReducedMotion={prefersReducedMotion}
              variant="compact"
              onNavigate={onNavigateRoute}
            />
          </div>

          {/* Supported Academy Stats Row */}
          <div className="grid grid-cols-3 gap-2 border-t border-nx-border/65 pt-3">
            <div className="space-y-0.5">
              <span className="flex items-center gap-1 font-heading text-[13px] font-semibold text-nx-text-primary">
                <AnimatedIcon
                  name="graduation-cap"
                  size={13}
                  animated={false}
                  className="text-nx-accent"
                />
                <span>{ACADEMY_TIERS.length} Stages</span>
              </span>
              <span className="block text-[10.5px] text-nx-text-secondary">
                Learning Path
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="flex items-center gap-1 font-heading text-[13px] font-semibold text-nx-text-primary">
                <AnimatedIcon
                  name="list-checks"
                  size={13}
                  animated={false}
                  className="text-nx-accent"
                />
                <span>4 Modules</span>
              </span>
              <span className="block text-[10.5px] text-nx-text-secondary">
                Per Stage
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="flex items-center gap-1 font-heading text-[13px] font-semibold text-nx-text-primary">
                <AnimatedIcon
                  name="shield-check"
                  size={13}
                  animated={false}
                  className="text-nx-accent"
                />
                <span>Rubric</span>
              </span>
              <span className="block text-[10.5px] text-nx-text-secondary">
                Verified
              </span>
            </div>
          </div>
        </div>

        {/* Column 2 — Learning Path (from ACADEMY_TIERS) */}
        <div className="space-y-3 lg:col-span-4 lg:border-r lg:border-nx-border/75 lg:pr-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <AnimatedIcon
                name="layers"
                size={15}
                animated={false}
                className="text-nx-accent"
              />
              <span className="font-heading text-[14px] font-semibold text-nx-text-primary">
                Learning Path
              </span>
            </div>
            <span className="whitespace-nowrap rounded-full border border-nx-border-strong/75 bg-nx-surface/80 px-2.5 py-0.5 font-mono text-[9.5px] text-nx-text-secondary">
              Structured · Practical · Rubric
            </span>
          </div>

          <div className="space-y-2">
            {ACADEMY_TIERS.map((tier, index) => {
              const stageNum = `0${index + 1}`;
              const isMaster = tier.id === "master";
              return (
                <Link
                  key={tier.id}
                  href="#academy"
                  onClick={(e) => onNavigateAnchor(e, "#academy")}
                  className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                    isMaster
                      ? "border-nx-accent/65 bg-nx-accent/12 shadow-[0_0_24px_-14px_var(--nx-accent-glow)] hover:border-nx-accent hover:bg-nx-accent/18"
                      : "border-nx-border/70 bg-nx-surface/65 hover:border-nx-accent/45 hover:bg-nx-surface-elevated/70"
                  }`}
                >
                  <span
                    className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-semibold ${
                      isMaster
                        ? "bg-nx-accent text-nx-accent-contrast"
                        : "border border-nx-border-strong/75 bg-nx-bg-secondary/80 text-nx-accent"
                    }`}
                  >
                    {stageNum}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block font-heading text-[13px] font-semibold leading-tight text-nx-text-primary">
                      {tier.level}
                    </span>
                    <span className="block truncate text-[11px] text-nx-text-secondary">
                      {tier.focus}
                    </span>
                  </div>
                  <AnimatedIcon
                    name="chevron-right"
                    size={14}
                    animated={false}
                    className={`shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                      isMaster ? "text-nx-accent" : "text-nx-text-muted group-hover:text-nx-text-primary"
                    }`}
                  />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Column 3 — Explore & Resources */}
        <div className="space-y-3 lg:col-span-4">
          <div className="flex items-center gap-2">
            <AnimatedIcon
              name="book-open"
              size={15}
              animated={false}
              className="text-nx-accent"
            />
            <span className="font-heading text-[14px] font-semibold text-nx-text-primary">
              Explore &amp; Resources
            </span>
          </div>

          <div className="space-y-2.5">
            {ACADEMY_RESOURCES.map((res) => (
              <Link
                key={res.id}
                href={res.href}
                onClick={(e) => {
                  if (res.isRoute) {
                    onNavigateRoute();
                    return;
                  }
                  onNavigateAnchor(e, res.href);
                }}
                className={`group flex items-center gap-3 rounded-xl border p-3 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                  res.featured
                    ? "border-nx-accent/55 bg-nx-accent/10 hover:border-nx-accent hover:bg-nx-accent/15"
                    : "border-nx-border/70 bg-nx-surface/65 hover:border-nx-accent/45 hover:bg-nx-surface-elevated/70"
                }`}
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-nx-border-strong/75 bg-nx-bg-secondary/80 text-nx-accent transition-transform duration-200 group-hover:scale-105">
                  <AnimatedIcon name={res.icon} size={17} animated={false} />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block font-heading text-[13.5px] font-semibold text-nx-text-primary">
                    {res.title}
                  </span>
                  <span className="block text-[11.5px] text-nx-text-secondary">
                    {res.description}
                  </span>
                </div>
                <AnimatedIcon
                  name="chevron-right"
                  size={14}
                  animated={false}
                  className={`shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                    res.featured
                      ? "text-nx-accent"
                      : "text-nx-text-muted opacity-0 group-hover:opacity-100"
                  }`}
                />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Navigation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-nx-border/75 pt-4">
        <div className="flex flex-wrap items-center gap-5 text-[12px] text-nx-text-secondary">
          <Link
            href="#how-it-works"
            onClick={(e) => onNavigateAnchor(e, "#how-it-works")}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
          >
            <AnimatedIcon
              name="play"
              size={13}
              animated={false}
              className="text-nx-accent"
            />
            <span>How the Academy Works</span>
          </Link>
          <span aria-hidden="true" className="h-3.5 w-px bg-nx-border-strong" />
          <Link
            href="#workspace"
            onClick={(e) => onNavigateAnchor(e, "#workspace")}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
          >
            <AnimatedIcon
              name="monitor"
              size={13}
              animated={false}
              className="text-nx-accent"
            />
            <span>AI Workspace</span>
          </Link>
          <span aria-hidden="true" className="h-3.5 w-px bg-nx-border-strong" />
          <Link
            href="#pricing"
            onClick={(e) => onNavigateAnchor(e, "#pricing")}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
          >
            <AnimatedIcon
              name="sparkles"
              size={13}
              animated={false}
              className="text-nx-accent"
            />
            <span>Pricing &amp; Plans</span>
          </Link>
        </div>

        <Link
          href="#academy"
          onClick={(e) => onNavigateAnchor(e, "#academy")}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-nx-accent px-5 py-2 text-[12.5px] font-semibold text-nx-accent-contrast shadow-[0_0_22px_-6px_var(--nx-accent-glow)] transition-colors hover:bg-nx-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
        >
          <span>Explore Academy</span>
          <AnimatedIcon name="arrow-up-right" size={14} animated={false} />
        </Link>
      </div>
    </div>
  );
}
