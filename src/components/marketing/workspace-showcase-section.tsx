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
      className="relative border-b border-nx-border/70 py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <MotionReveal className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(300px,336px)_minmax(0,1fr)] xl:grid-cols-[356px_minmax(0,1fr)] lg:items-center lg:gap-7 xl:gap-9">
          {/* Left Editorial Column */}
          <div className="space-y-5">
            <div className="space-y-3">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-nx-accent">
                AI WORKSPACE
              </p>

              <h2
                id="workspace-heading"
                className="font-heading text-[1.9rem] font-semibold leading-[1.09] tracking-[-0.03em] text-nx-text-primary sm:text-[2.25rem] xl:text-[2.45rem]"
              >
                Prompt input, context, coaching, and iteration in one view
              </h2>

              <p className="text-sm leading-[1.58] text-nx-text-secondary sm:text-[0.92rem]">
                A unified workspace that helps you turn ideas into clear
                requirements, better prompts, and high-quality results — with
                context, guidance, and iterative improvement built in.
              </p>
            </div>

            <div className="space-y-2 pt-0.5">
              {WORKSPACE_HIGHLIGHTS.map((item) => {
                const selected = item.id === activeHighlight;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveHighlight(item.id)}
                    aria-pressed={selected}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                      selected
                        ? "border-nx-accent/55 bg-nx-surface-elevated/90 shadow-[0_0_26px_-10px_var(--nx-accent-glow)]"
                        : "border-nx-border/75 bg-nx-surface/65 hover:border-nx-border-strong hover:bg-nx-surface/85"
                    }`}
                  >
                    <span
                      className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        selected
                          ? "border-nx-accent/45 bg-nx-accent/15 text-nx-accent"
                          : "border-nx-border bg-nx-bg-secondary/80 text-nx-text-secondary"
                      }`}
                    >
                      <AnimatedIcon name={item.icon} size={16} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold leading-snug text-nx-text-primary">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-snug text-nx-text-secondary">
                        {item.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Workspace Application Preview */}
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
