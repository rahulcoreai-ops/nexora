"use client";

import { useState } from "react";
import { MotionReveal } from "@/components/motion/reveal";
import { WorkspaceShowcaseApp } from "@/components/marketing/workspace-showcase-app";
import {
  WORKSPACE_HIGHLIGHTS,
  type WorkspaceHighlightItem,
} from "@/components/marketing/workspace-showcase-data";
import { AnimatedIcon } from "@/components/ui/animated-icon";

export function WorkspaceShowcaseSection() {
  const [activeHighlight, setActiveHighlight] =
    useState<WorkspaceHighlightItem["id"]>("input");

  return (
    <section
      id="workspace"
      data-river-stage="application"
      aria-labelledby="workspace-heading"
      className="relative border-b border-nx-border/70 py-10 sm:py-12 lg:py-14"
    >
      <div className="mx-auto w-full max-w-[1340px] px-4 sm:px-6 lg:px-8">
        <MotionReveal className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(280px,330px)_minmax(0,1fr)] xl:grid-cols-[346px_minmax(0,1fr)] lg:items-center lg:gap-7 xl:gap-8">
          {/* Left Editorial Column (~30–34% desktop width) */}
          <div className="space-y-4">
            <div className="space-y-2.5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-nx-accent">
                AI WORKSPACE
              </p>

              <h2
                id="workspace-heading"
                className="font-heading text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.03em] text-nx-text-primary sm:text-[2.05rem] xl:text-[2.2rem]"
              >
                Prompt input, context, coaching, and iteration in one view
              </h2>

              <p className="text-[13.5px] leading-[1.55] text-nx-text-secondary sm:text-[0.9rem]">
                Turn rough ideas into structured prompts, guided requirements,
                and repeatable workflows without leaving the canvas.
              </p>
            </div>

            {/* Maximum 3 compact benefit indicators */}
            <div className="space-y-2">
              {WORKSPACE_HIGHLIGHTS.map((item) => {
                const selected = item.id === activeHighlight;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveHighlight(item.id)}
                    aria-pressed={selected}
                    className={`flex min-h-[48px] w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                      selected
                        ? "border-nx-accent/55 bg-nx-surface-elevated/90 shadow-[0_0_22px_-10px_var(--nx-accent-glow)]"
                        : "border-nx-border/75 bg-nx-surface/65 hover:border-nx-border-strong hover:bg-nx-surface/85"
                    }`}
                  >
                    <span
                      className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        selected
                          ? "border-nx-accent/45 bg-nx-accent/15 text-nx-accent"
                          : "border-nx-border bg-nx-bg-secondary/80 text-nx-text-secondary"
                      }`}
                    >
                      <AnimatedIcon name={item.icon} size={14} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-semibold leading-tight text-nx-text-primary">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-nx-text-secondary">
                        {item.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Compact Workspace Demonstration (~66–70% desktop width) */}
          <div className="min-w-0">
            <WorkspaceShowcaseApp
              activeHighlight={activeHighlight}
              onSelectHighlight={setActiveHighlight}
            />
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
