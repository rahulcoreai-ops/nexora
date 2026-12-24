"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";

interface ProductMegaMenuProps {
  onNavigateAnchor: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
  onNavigateRoute: () => void;
}

interface ProductFeatureEntry {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: AnimatedIconName;
  featured?: boolean;
  isRoute?: boolean;
}

const PRODUCT_FEATURES: readonly ProductFeatureEntry[] = [
  {
    id: "ai-workspace",
    title: "AI Workspace",
    description: "Plan, create and build in one place.",
    href: "#workspace",
    icon: "layers",
  },
  {
    id: "ai-chat",
    title: "AI Chat",
    description: "Work through ideas with adaptive AI.",
    href: "#workspace",
    icon: "message-circle-more",
  },
  {
    id: "prompt-coach",
    title: "Prompt Coach",
    description: "Turn rough ideas into precise prompts.",
    href: "#adaptive-intelligence",
    icon: "sparkles",
  },
  {
    id: "prompt-library",
    title: "Prompt Library",
    description: "Discover reusable, structured prompts.",
    href: "/prompt-library",
    icon: "book-open",
    featured: true,
    isRoute: true,
  },
  {
    id: "projects-memory",
    title: "Projects & Memory",
    description: "Keep context and work connected.",
    href: "#adaptive-intelligence",
    icon: "database",
  },
  {
    id: "prompt-playground",
    title: "Prompt Playground",
    description: "Compare and refine prompt variants.",
    href: "#playground",
    icon: "play",
  },
] as const;

export function ProductMegaMenu({
  onNavigateAnchor,
  onNavigateRoute,
}: ProductMegaMenuProps) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-6">
        {/* Column 1 — Explore NEXORA */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-3 lg:border-r lg:border-nx-border/75 lg:pr-5">
          <div className="space-y-2.5">
            <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-nx-accent">
              Explore NEXORA
            </p>
            <h3 className="font-heading text-[1.4rem] font-semibold leading-[1.15] tracking-[-0.025em] text-nx-text-primary">
              One workspace.{" "}
              <span className="block">
                More ways to{" "}
                <span className="italic text-nx-accent">create.</span>
              </span>
            </h3>
            <p className="text-[12.5px] leading-[1.5] text-nx-text-secondary">
              Everything you need to think, learn and build with AI.
            </p>
          </div>

          {/* Compact Workspace Mini-Preview Card */}
          <div className="rounded-2xl border border-nx-border-strong/75 bg-nx-surface/80 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-nx-text-muted/60" />
                <span className="size-1.5 rounded-full bg-nx-text-muted/60" />
                <span className="size-1.5 rounded-full bg-nx-accent/80" />
              </div>
              <span className="font-mono text-[9px] text-nx-text-muted">
                Workspace
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <div className="col-span-1 space-y-1.5 rounded-lg border border-nx-border/60 bg-nx-bg-secondary/70 p-1.5">
                <div className="h-1.5 w-full rounded bg-nx-accent/45" />
                <div className="h-1.5 w-4/5 rounded bg-nx-border-strong" />
                <div className="h-1.5 w-3/5 rounded bg-nx-border-strong" />
              </div>
              <div className="col-span-3 space-y-1.5 rounded-lg border border-nx-border/60 bg-nx-bg-secondary/70 p-2">
                <div className="flex items-center justify-between">
                  <div className="h-2 w-2/3 rounded bg-nx-text-muted/35" />
                  <span className="inline-flex size-3.5 items-center justify-center rounded-full bg-nx-accent text-[8px] font-bold text-nx-accent-contrast">
                    →
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <div className="h-5 rounded border border-nx-border/60 bg-nx-surface" />
                  <div className="h-5 rounded border border-nx-accent/35 bg-nx-accent/10" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-nx-text-primary">
              <AnimatedIcon
                name="layers"
                size={14}
                animated={false}
                className="text-nx-accent"
              />
              <span>NEXORA Workspace</span>
            </div>
            <p className="text-[11.5px] leading-[1.4] text-nx-text-secondary">
              Your adaptive space for focused AI work.
            </p>
            <Link
              href="#workspace"
              onClick={(e) => onNavigateAnchor(e, "#workspace")}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-nx-accent transition-colors hover:text-nx-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
            >
              <span>Explore workspace</span>
              <AnimatedIcon name="arrow-up-right" size={13} animated={false} />
            </Link>
          </div>
        </div>

        {/* Column 2 — 2x3 Product Capabilities Grid */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-6 lg:border-r lg:border-nx-border/75 lg:pr-5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PRODUCT_FEATURES.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  if (item.isRoute) {
                    onNavigateRoute();
                    return;
                  }
                  onNavigateAnchor(e, item.href);
                }}
                className={`group flex items-start gap-3 rounded-2xl border p-3.5 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                  item.featured
                    ? "border-nx-accent/55 bg-nx-accent/10 hover:border-nx-accent hover:bg-nx-accent/15"
                    : "border-nx-border/70 bg-nx-surface/65 hover:border-nx-accent/45 hover:bg-nx-surface-elevated/70"
                }`}
              >
                <span
                  className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${
                    item.featured
                      ? "border-nx-accent/50 bg-nx-accent/15 text-nx-accent"
                      : "border-nx-border-strong/75 bg-nx-bg-secondary/80 text-nx-accent"
                  }`}
                >
                  <AnimatedIcon name={item.icon} size={17} animated={false} />
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading text-[13.5px] font-semibold text-nx-text-primary">
                      {item.title}
                    </span>
                    <AnimatedIcon
                      name="chevron-right"
                      size={13}
                      animated={false}
                      className={`transition-transform duration-200 group-hover:translate-x-0.5 ${
                        item.featured
                          ? "text-nx-accent"
                          : "text-nx-text-muted opacity-0 group-hover:opacity-100"
                      }`}
                    />
                  </div>
                  <p className="text-[11.5px] leading-[1.4] text-nx-text-secondary">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="border-t border-nx-border/65 pt-3">
            <Link
              href="#how-it-works"
              onClick={(e) => onNavigateAnchor(e, "#how-it-works")}
              className="group inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-nx-accent transition-colors hover:text-nx-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
            >
              <span>View all features</span>
              <AnimatedIcon
                name="arrow-right"
                size={13}
                animated={false}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>

        {/* Column 3 — Start Creating Featured Card */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-3">
          <div className="space-y-2">
            <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-nx-accent">
              Start Creating
            </p>
            <h3 className="font-heading text-[1.35rem] font-semibold leading-[1.15] tracking-[-0.025em] text-nx-text-primary">
              Make your next{" "}
              <span className="italic text-nx-accent">idea happen.</span>
            </h3>
            <p className="text-[12.5px] leading-[1.48] text-nx-text-secondary">
              Move from a simple brief to a clear, capable workflow.
            </p>
          </div>

          <div className="rounded-2xl border border-nx-border-strong/75 bg-nx-surface/80 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-nx-text-muted/60" />
                <span className="size-1.5 rounded-full bg-nx-text-muted/60" />
                <span className="size-1.5 rounded-full bg-nx-accent/80" />
              </div>
              <span className="font-mono text-[9px] text-nx-text-muted">
                Workflow
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <div className="flex h-10 items-center justify-center rounded-lg border border-nx-border/60 bg-nx-bg-secondary/80 text-nx-text-secondary">
                <AnimatedIcon name="code-xml" size={14} animated={false} />
              </div>
              <div className="flex h-10 items-center justify-center rounded-lg border border-nx-accent/40 bg-nx-accent/10 text-nx-accent">
                <AnimatedIcon name="sparkles" size={14} animated={false} />
              </div>
              <div className="flex h-10 items-center justify-center rounded-lg border border-nx-border/60 bg-nx-bg-secondary/80 text-nx-text-secondary">
                <AnimatedIcon name="chart-column" size={14} animated={false} />
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <Link
              href="#workspace"
              onClick={(e) => onNavigateAnchor(e, "#workspace")}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full bg-nx-accent px-4 py-2 text-[12.5px] font-semibold text-nx-accent-contrast shadow-[0_0_22px_-6px_var(--nx-accent-glow)] transition-colors hover:bg-nx-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
            >
              <span>Explore the workspace</span>
              <AnimatedIcon name="arrow-up-right" size={14} animated={false} />
            </Link>
            <div className="flex items-center gap-1.5 text-[11px] text-nx-text-secondary">
              <AnimatedIcon
                name="shield-check"
                size={13}
                animated={false}
                className="shrink-0 text-nx-accent"
              />
              <span>Built for learning, creating and focused work.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-nx-border/75 pt-4">
        <div className="flex flex-wrap items-center gap-5 text-[12px] text-nx-text-secondary">
          <Link
            href="#how-it-works"
            onClick={(e) => onNavigateAnchor(e, "#how-it-works")}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
          >
            <AnimatedIcon
              name="sparkles"
              size={13}
              animated={false}
              className="text-nx-accent"
            />
            <span>How it works</span>
          </Link>
          <span aria-hidden="true" className="h-3.5 w-px bg-nx-border-strong" />
          <Link
            href="#devices"
            onClick={(e) => onNavigateAnchor(e, "#devices")}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
          >
            <AnimatedIcon
              name="monitor"
              size={13}
              animated={false}
              className="text-nx-accent"
            />
            <span>Multi-device</span>
          </Link>
          <span aria-hidden="true" className="h-3.5 w-px bg-nx-border-strong" />
          <Link
            href="#get-started"
            onClick={(e) => onNavigateAnchor(e, "#get-started")}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
          >
            <AnimatedIcon
              name="info"
              size={13}
              animated={false}
              className="text-nx-accent"
            />
            <span>Get started</span>
          </Link>
        </div>

        <Link
          href="#get-started"
          onClick={(e) => onNavigateAnchor(e, "#get-started")}
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-nx-accent transition-colors hover:text-nx-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
        >
          <span>All NEXORA products</span>
          <AnimatedIcon name="arrow-up-right" size={13} animated={false} />
        </Link>
      </div>
    </div>
  );
}
