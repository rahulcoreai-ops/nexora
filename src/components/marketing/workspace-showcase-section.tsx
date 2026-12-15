"use client";

import { useState } from "react";
import { MotionReveal } from "@/components/motion/reveal";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

interface WorkspaceTaskPreset {
  id: string;
  label: string;
  rawPrompt: string;
  improvedPrompt: string;
  initialResponse: string;
  refinedResponse: string;
}

const WORKSPACE_PRESETS: readonly WorkspaceTaskPreset[] = [
  {
    id: "launch-plan",
    label: "Build Project Brief",
    rawPrompt: "Plan a portfolio web app launch for next month.",
    improvedPrompt:
      "Create a 4-week milestone plan for launching a personal developer portfolio web app. Include responsive checks, accessibility verification, and realistic solo-builder scope.",
    initialResponse:
      "Draft outline: Week 1 setup, Week 2 UI build, Week 3 polish, Week 4 deploy.",
    refinedResponse:
      "Refined plan with your scoped context: Week 1 token & routing scaffold -> Week 2 case-study templates -> Week 3 360px–1440px contrast & keyboard audit -> Week 4 static asset optimization & launch checklist.",
  },
  {
    id: "study-guide",
    label: "Synthesize Study Notes",
    rawPrompt: "Explain database indexing so I remember it.",
    improvedPrompt:
      "Explain B-tree vs hash database indexes for an intermediate CS student. Compare read vs write trade-offs with one concrete query example and a 3-question self-check.",
    initialResponse:
      "Indexes speed up lookups by storing sorted keys pointing to table rows.",
    refinedResponse:
      "Structured brief: (1) Why full-table scans slow down as rows grow; (2) B-tree range queries vs hash equality lookups; (3) Write-amplification trade-off; (4) 3 quick diagnostic questions to test recall.",
  },
];

const CONTEXT_CHIPS = [
  "Project: Student Builder MVP",
  "Tone: Direct & Technical",
  "Constraint: No Unverified Claims",
] as const;

export function WorkspaceShowcaseSection() {
  const [presetId, setPresetId] = useState<string>(WORKSPACE_PRESETS[0].id);
  const [customPrompt, setCustomPrompt] = useState<string>(
    WORKSPACE_PRESETS[0].rawPrompt,
  );
  const [activeContexts, setActiveContexts] = useState<string[]>([
    CONTEXT_CHIPS[0],
    CONTEXT_CHIPS[2],
  ]);
  const [iterationMode, setIterationMode] = useState<"initial" | "refined">(
    "refined",
  );

  const preset =
    WORKSPACE_PRESETS.find((item) => item.id === presetId) ??
    WORKSPACE_PRESETS[0];

  const handleSelectPreset = (item: WorkspaceTaskPreset) => {
    setPresetId(item.id);
    setCustomPrompt(item.rawPrompt);
  };

  const toggleContext = (chip: string) => {
    setActiveContexts((prev) =>
      prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip],
    );
  };

  const trimmedPrompt = customPrompt.trim();
  const isCustomEdited = trimmedPrompt.length > 0 && trimmedPrompt !== preset.rawPrompt;

  const displayedImprovedPrompt = isCustomEdited
    ? `Clarify goal ("${trimmedPrompt}") with explicit target audience, output format, and ${
        activeContexts.length > 0
          ? `scoped context (${activeContexts.join(", ")})`
          : "baseline constraints"
      }.`
    : preset.improvedPrompt;

  return (
    <section
      id="workspace"
      data-river-stage="application"
      aria-labelledby="workspace-heading"
      className="border-b border-nx-border/70 bg-nx-bg-secondary/28 py-14 sm:py-20"
    >
      <Container>
        <MotionReveal className="space-y-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <SectionHeading
              id="workspace-heading"
              eyebrow="AI Workspace"
              heading="Prompt input, context, coaching, and iteration in one view"
              description="Work side-by-side with Prompt Coach rather than guessing in a blank chat box."
            />
            <Badge variant="outline" className="self-start lg:self-auto">
              Interactive Demo Preview · Simulated local state (no live AI API)
            </Badge>
          </div>

          <Card
            variant="elevated"
            className="nx-glass-panel space-y-5 p-4 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-nx-border pb-4">
              <div className="flex flex-wrap items-center gap-2">
                {WORKSPACE_PRESETS.map((item) => (
                  <Button
                    key={item.id}
                    variant={item.id === preset.id ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => handleSelectPreset(item)}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
              <span className="font-mono text-[11px] text-nx-text-secondary">
                Active project scopes: {activeContexts.length}/{CONTEXT_CHIPS.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-xl border border-nx-border bg-nx-surface p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="workspace-demo-prompt"
                      className="font-mono text-[11px] uppercase tracking-wider text-nx-text-secondary"
                    >
                      1. Prompt Input (Editable Demo)
                    </label>
                    <AnimatedIcon name="terminal" size={14} className="text-nx-text-secondary" />
                  </div>
                  <textarea
                    id="workspace-demo-prompt"
                    rows={2}
                    value={customPrompt}
                    onChange={(event) => setCustomPrompt(event.target.value)}
                    className="w-full resize-none rounded-lg border border-nx-border bg-nx-bg-secondary px-3 py-2 text-sm text-nx-text-primary placeholder:text-nx-text-secondary focus-visible:outline-2 focus-visible:outline-nx-accent"
                  />
                </div>

                <div className="rounded-xl border border-nx-border bg-nx-surface p-4 space-y-2.5">
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-nx-text-secondary">
                    2. Project Context (Click to toggle)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CONTEXT_CHIPS.map((chip) => {
                      const active = activeContexts.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleContext(chip)}
                          aria-pressed={active}
                          className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                            active
                              ? "border-nx-accent bg-nx-accent-subtle text-nx-accent"
                              : "border-nx-border bg-nx-bg-secondary text-nx-text-secondary hover:text-nx-text-primary"
                          }`}
                        >
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-nx-accent/35 bg-nx-surface p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-nx-accent">
                      3. Prompt Improvement
                    </span>
                    <AnimatedIcon name="sparkles" size={14} className="text-nx-accent" />
                  </div>
                  <p className="font-mono text-xs leading-relaxed text-nx-text-primary">
                    {displayedImprovedPrompt}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-xl border border-nx-border bg-nx-surface p-4 sm:p-5 lg:col-span-7">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-nx-border pb-3">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-nx-text-secondary">
                      4. AI Response & Refinement
                    </span>
                    <div className="inline-flex rounded-full border border-nx-border bg-nx-bg-secondary p-0.5">
                      <button
                        type="button"
                        onClick={() => setIterationMode("initial")}
                        aria-pressed={iterationMode === "initial"}
                        className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                          iterationMode === "initial"
                            ? "bg-nx-surface-elevated text-nx-text-primary"
                            : "text-nx-text-secondary hover:text-nx-text-primary"
                        }`}
                      >
                        Initial Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => setIterationMode("refined")}
                        aria-pressed={iterationMode === "refined"}
                        className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                          iterationMode === "refined"
                            ? "bg-nx-accent text-nx-accent-contrast"
                            : "text-nx-text-secondary hover:text-nx-text-primary"
                        }`}
                      >
                        Refined Pass
                      </button>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-nx-text-primary sm:text-base">
                    {iterationMode === "refined"
                      ? preset.refinedResponse
                      : preset.initialResponse}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-nx-border pt-3 text-xs text-nx-text-secondary">
                  <span>
                    Context applied:{" "}
                    {activeContexts.length > 0
                      ? activeContexts.join(" · ")
                      : "None (baseline prompt only)"}
                  </span>
                  <span className="font-mono text-[11px] text-nx-accent">
                    {iterationMode === "refined" ? "Pass 2/2" : "Pass 1/2"}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </MotionReveal>
      </Container>
    </section>
  );
}
