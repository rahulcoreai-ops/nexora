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
  isolationBoundary: string;
  retentionRule: string;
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
    isolationBoundary: "Isolated to current thread",
    retentionRule: "Auto-clears on session close",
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
    isolationBoundary: "Bound to Web App MVP only",
    retentionRule: "User-editable per workspace",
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
    isolationBoundary: "Applies only after explicit save",
    retentionRule: "Inspectable & revocable anytime",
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
    isolationBoundary: "Single-response override",
    retentionRule: "Never auto-promoted to memory",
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
  const [revokedSamples, setRevokedSamples] = useState<Record<string, boolean>>({});
  const [inspectorStatus, setInspectorStatus] = useState<string>(
    "Inspect any scope to verify what NEXORA remembers before it shapes your AI Workspace prompts.",
  );

  const activeScope =
    MEMORY_SCOPES.find((item) => item.id === selectedScopeId) ?? MEMORY_SCOPES[0];
  const isScopeEnabled = enabledScopes[activeScope.id];
  const isSampleRevoked = Boolean(revokedSamples[activeScope.id]);
  const activeCount = Object.values(enabledScopes).filter(Boolean).length;

  const toggleScopeEnabled = () => {
    const nextEnabled = !enabledScopes[activeScope.id];
    setEnabledScopes((prev) => ({
      ...prev,
      [activeScope.id]: nextEnabled,
    }));
    setInspectorStatus(
      nextEnabled
        ? `${activeScope.title} restored for future runs.`
        : `${activeScope.title} paused. Isolated from AI Workspace context.`,
    );
    dispatchRiverPulse("convergence", 0.78);
  };

  const toggleRevokeSample = () => {
    const nextRevoked = !isSampleRevoked;
    setRevokedSamples((prev) => ({
      ...prev,
      [activeScope.id]: nextRevoked,
    }));
    setInspectorStatus(
      nextRevoked
        ? `Revoked sample memory entry from ${activeScope.title}.`
        : `Restored sample memory entry in ${activeScope.title}.`,
    );
    dispatchRiverPulse("convergence", 0.62);
  };

  return (
    <section
      id="adaptive-intelligence"
      data-river-stage="convergence"
      aria-labelledby="adaptive-heading"
      className="relative border-b border-nx-border/70 py-14 sm:py-20"
    >
      <Container>
        <MotionReveal className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl bg-nx-bg/78 p-4 backdrop-blur-[2px] sm:p-5 lg:bg-nx-bg/72">
              <SectionHeading
                id="adaptive-heading"
                eyebrow="Adaptive Intelligence"
                heading="Memory you can inspect, isolate, and revoke"
                description="How NEXORA adapts without guesswork: session context, project memory, personal preferences, and one-time corrections stay separated and user-controlled."
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {MEMORY_SCOPES.map((scope) => {
                const selected = scope.id === activeScope.id;
                const enabled = enabledScopes[scope.id];
                return (
                  <button
                    key={scope.id}
                    type="button"
                    onClick={() => {
                      setSelectedScopeId(scope.id);
                      setInspectorStatus(`Inspecting ${scope.title} (${scope.scopeLabel}).`);
                    }}
                    aria-pressed={selected}
                    className={`flex min-h-[56px] cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                      selected
                        ? "border-nx-accent bg-nx-surface-elevated"
                        : "border-nx-border bg-nx-surface hover:border-nx-border-strong"
                    }`}
                  >
                    <span className="flex min-w-0 items-start gap-3">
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
                    </span>
                    <span
                      className={`mt-1 shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        enabled
                          ? "bg-nx-accent/15 text-nx-accent"
                          : "bg-nx-bg-secondary text-nx-text-muted"
                      }`}
                    >
                      {enabled ? "On" : "Paused"}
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
                  Memory Control Inspector · {activeCount}/4 Scopes Active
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

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-nx-border bg-nx-surface/75 px-3.5 py-2.5">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-nx-text-muted">
                  Isolation Boundary
                </span>
                <span className="mt-1 block text-xs font-medium text-nx-text-primary">
                  {activeScope.isolationBoundary}
                </span>
              </div>
              <div className="rounded-xl border border-nx-border bg-nx-surface/75 px-3.5 py-2.5">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-nx-text-muted">
                  Retention Policy
                </span>
                <span className="mt-1 block text-xs font-medium text-nx-text-primary">
                  {activeScope.retentionRule}
                </span>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-nx-border bg-nx-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-nx-text-secondary">
                  Stored Context Sample
                </span>
                <span className="font-mono text-[11px] text-nx-accent">
                  {activeScope.scopeLabel}
                </span>
              </div>
              <p
                className={`font-mono text-xs leading-relaxed sm:text-sm ${
                  isSampleRevoked
                    ? "text-nx-text-muted line-through"
                    : "text-nx-text-primary"
                }`}
              >
                {isSampleRevoked
                  ? "Sample revoked — excluded from prompt context assembly."
                  : activeScope.sampleEntry}
              </p>
              <p className="text-xs text-nx-text-secondary">
                {activeScope.provenance}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p aria-live="polite" className="text-xs text-nx-text-secondary">
                {inspectorStatus}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleRevokeSample}
                  className="min-h-[44px]"
                >
                  {isSampleRevoked ? "Restore Sample" : "Revoke Entry"}
                </Button>
                <Button
                  variant={isScopeEnabled ? "secondary" : "primary"}
                  size="sm"
                  onClick={toggleScopeEnabled}
                  className="min-h-[44px]"
                >
                  {isScopeEnabled ? "Pause This Scope" : "Restore This Scope"}
                </Button>
              </div>
            </div>
          </Card>
        </MotionReveal>
      </Container>
    </section>
  );
}
