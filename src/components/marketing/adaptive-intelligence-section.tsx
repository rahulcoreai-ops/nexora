"use client";

import { useState } from "react";
import { MotionReveal } from "@/components/motion/reveal";
import { dispatchRiverPulse } from "@/components/river/river-pulse";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

interface MemoryScope {
  id: "conversation" | "project" | "preferences" | "feedback";
  title: string;
  scopeLabel: string;
  summary: string;
  sampleEntry: string;
  provenance: string;
  icon: AnimatedIconName;
}

const MEMORY_SCOPES: readonly MemoryScope[] = [
  {
    id: "conversation",
    title: "Conversation context",
    scopeLabel: "Session-scoped",
    summary:
      "Tracks active goals and clarifications for the current thread without leaking into unrelated projects.",
    sampleEntry: "Goal: Design responsive onboarding flow for student builders.",
    provenance: "Active session · Auto-expires after session",
    icon: "message-square-code",
  },
  {
    id: "project",
    title: "Project-specific memory",
    scopeLabel: "Project-isolated",
    summary:
      "Keeps architecture notes, glossary terms, and constraints isolated per project workspace.",
    sampleEntry: "Stack: Next.js App Router, Tailwind CSS v4, strict TypeScript.",
    provenance: "Confirmed in Project: Web App MVP · Editable",
    icon: "layers",
  },
  {
    id: "preferences",
    title: "User preferences",
    scopeLabel: "Consented profile",
    summary:
      "Stores explicit formatting and tone preferences only when you choose to promote them.",
    sampleEntry: "Preference: Concise diffs, no unverified claims, plain labels.",
    provenance: "User-approved · Inspectable & deletable",
    icon: "sliders",
  },
  {
    id: "feedback",
    title: "Feedback and corrections",
    scopeLabel: "One-off guard",
    summary:
      "Applies immediate corrections to the current task without silently overwriting permanent preferences.",
    sampleEntry: "Correction: Keep this single summary under 90 words.",
    provenance: "Applied once · Not promoted unless confirmed",
    icon: "brain",
  },
];

export function AdaptiveIntelligenceSection() {
  const [selectedScopeId, setSelectedScopeId] =
    useState<MemoryScope["id"]>("project");
  const [enabledScopes, setEnabledScopes] = useState<Record<string, boolean>>({
    conversation: true,
    project: true,
    preferences: true,
    feedback: true,
  });

  const activeScope =
    MEMORY_SCOPES.find((item) => item.id === selectedScopeId) ?? MEMORY_SCOPES[0];
  const isScopeEnabled = enabledScopes[activeScope.id];

  const toggleScopeEnabled = () => {
    setEnabledScopes((prev) => ({
      ...prev,
      [activeScope.id]: !prev[activeScope.id],
    }));
    dispatchRiverPulse("convergence", 0.78);
  };

  return (
    <section
      id="adaptive-intelligence"
      data-river-stage="convergence"
      aria-labelledby="adaptive-heading"
      className="border-b border-nx-border/70 py-14 sm:py-20"
    >
      <Container>
        <MotionReveal className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          <div className="space-y-6 lg:col-span-5">
            <SectionHeading
              id="adaptive-heading"
              eyebrow="Adaptive Intelligence"
              heading="Memory you can inspect, isolate, and revoke"
              description="NEXORA separates session context, project memory, personal preferences, and one-time corrections so adaptation stays predictable and under your control."
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {MEMORY_SCOPES.map((scope) => {
                const selected = scope.id === activeScope.id;
                return (
                  <button
                    key={scope.id}
                    type="button"
                    onClick={() => setSelectedScopeId(scope.id)}
                    aria-pressed={selected}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      selected
                        ? "border-nx-accent bg-nx-surface-elevated"
                        : "border-nx-border bg-nx-surface hover:border-nx-border-strong"
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border ${
                        selected
                          ? "border-nx-accent/40 bg-nx-accent-subtle text-nx-accent"
                          : "border-nx-border bg-nx-bg-secondary text-nx-text-secondary"
                      }`}
                    >
                      <AnimatedIcon name={scope.icon} size={16} />
                    </span>
                    <span className="min-w-0 space-y-0.5">
                      <span className="block text-sm font-medium text-nx-text-primary">
                        {scope.title}
                      </span>
                      <span className="block font-mono text-[11px] text-nx-text-secondary">
                        {scope.scopeLabel}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <Card
            variant="elevated"
            className="nx-glass-panel space-y-5 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-nx-border pb-4">
              <div className="space-y-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-nx-text-secondary">
                  Memory Control Inspector · Local Preview
                </span>
                <h3 className="font-heading text-lg font-medium text-nx-text-primary">
                  {activeScope.title}
                </h3>
              </div>
              <Badge variant={isScopeEnabled ? "accent" : "neutral"}>
                {isScopeEnabled ? "Context Active" : "Paused by User"}
              </Badge>
            </div>

            <p className="text-sm leading-relaxed text-nx-text-secondary">
              {activeScope.summary}
            </p>

            <div className="rounded-xl border border-nx-border bg-nx-surface p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-nx-text-secondary">
                  Stored Context Sample
                </span>
                <span className="font-mono text-[11px] text-nx-accent">
                  {activeScope.scopeLabel}
                </span>
              </div>
              <p className="font-mono text-xs leading-relaxed text-nx-text-primary sm:text-sm">
                {activeScope.sampleEntry}
              </p>
              <p className="text-xs text-nx-text-secondary">
                {activeScope.provenance}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-nx-text-secondary">
                A one-time correction stays scoped unless you explicitly save it.
              </p>
              <Button
                variant={isScopeEnabled ? "secondary" : "primary"}
                size="sm"
                onClick={toggleScopeEnabled}
              >
                {isScopeEnabled ? "Pause This Scope" : "Restore This Scope"}
              </Button>
            </div>
          </Card>
        </MotionReveal>
      </Container>
    </section>
  );
}
