"use client";

import { useState } from "react";
import { MotionReveal } from "@/components/motion/reveal";
import { dispatchRiverPulse } from "@/components/river/river-pulse";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { PLAYGROUND_SCENARIOS } from "@/config/site";

export function PlaygroundSection() {
  const [scenarioId, setScenarioId] = useState<string>(
    PLAYGROUND_SCENARIOS[0].id,
  );
  const [variantId, setVariantId] = useState<string>(
    PLAYGROUND_SCENARIOS[0].variants[0].id,
  );
  const [savedKeys, setSavedKeys] = useState<string[]>([]);

  const scenario =
    PLAYGROUND_SCENARIOS.find((item) => item.id === scenarioId) ??
    PLAYGROUND_SCENARIOS[0];
  const activeVariant =
    scenario.variants.find((item) => item.id === variantId) ??
    scenario.variants[0];

  const currentKey = `${scenario.id}:${activeVariant.id}`;
  const isSaved = savedKeys.includes(currentKey);

  const handleToggleSave = () => {
    setSavedKeys((prev) =>
      prev.includes(currentKey)
        ? prev.filter((item) => item !== currentKey)
        : [...prev, currentKey],
    );
    dispatchRiverPulse("experimentation", 0.9);
  };

  return (
    <section
      id="playground"
      data-river-stage="experimentation"
      aria-labelledby="playground-heading"
      className="border-b border-nx-border/70 bg-nx-bg-secondary/28 py-14 sm:py-20"
    >
      <Container>
        <MotionReveal className="space-y-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <SectionHeading
              id="playground-heading"
              eyebrow="Prompt Playground"
              heading="Compare prompt variants side-by-side before you commit"
              description="Evaluate original vs improved prompts, inspect trade-offs across structured variations, and save proven patterns locally."
            />
            <Badge variant="outline" className="self-start lg:self-auto">
              Local Demo State · Saved prompts ({savedKeys.length})
            </Badge>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {PLAYGROUND_SCENARIOS.map((item) => (
                <Button
                  key={item.id}
                  variant={item.id === scenario.id ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => {
                    setScenarioId(item.id);
                    setVariantId(item.variants[0].id);
                  }}
                >
                  {item.title}
                </Button>
              ))}
            </div>

            <Button
              variant={isSaved ? "primary" : "secondary"}
              size="sm"
              onClick={handleToggleSave}
              aria-pressed={isSaved}
            >
              <AnimatedIcon
                name={isSaved ? "bookmark-check" : "bookmark"}
                size={15}
              />
              <span>{isSaved ? "Saved to Demo Library" : "Save Prompt"}</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-nx-text-secondary">
                  Original Prompt
                </span>
                <Badge variant="neutral">Baseline</Badge>
              </div>
              <p className="font-mono text-xs leading-relaxed text-nx-text-secondary sm:text-sm">
                {scenario.originalPrompt}
              </p>
            </Card>

            <Card className="border-nx-accent/40 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-nx-accent">
                  Improved Prompt
                </span>
                <Badge variant="accent">Coach Revised</Badge>
              </div>
              <p className="font-mono text-xs leading-relaxed text-nx-text-primary sm:text-sm">
                {scenario.improvedPrompt}
              </p>
            </Card>
          </div>

          <Card variant="elevated" className="nx-glass-panel space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-nx-border pb-4">
              <div className="flex items-center gap-2">
                <AnimatedIcon
                  name="message-square-diff"
                  size={17}
                  className="text-nx-accent"
                />
                <span className="font-heading text-base font-medium text-nx-text-primary">
                  Prompt Variations & Output Comparison
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {scenario.variants.map((variant) => {
                  const selected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setVariantId(variant.id)}
                      aria-pressed={selected}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                        selected
                          ? "border-nx-accent bg-nx-accent text-nx-accent-contrast"
                          : "border-nx-border bg-nx-surface text-nx-text-secondary hover:text-nx-text-primary"
                      }`}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-nx-border bg-nx-surface p-4 space-y-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-nx-text-secondary">
                  Selected Variation Prompt ({activeVariant.label})
                </span>
                <p className="font-mono text-xs leading-relaxed text-nx-text-primary sm:text-sm">
                  {activeVariant.prompt}
                </p>
              </div>

              <div className="rounded-xl border border-nx-border bg-nx-surface p-4 space-y-3">
                <div className="space-y-1.5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-nx-accent">
                    Simulated Output Behavior
                  </span>
                  <p className="text-sm leading-relaxed text-nx-text-primary">
                    {activeVariant.outputSummary}
                  </p>
                </div>
                <div className="border-t border-nx-border pt-2.5 text-xs text-nx-text-secondary">
                  <span className="font-mono text-nx-text-primary">Trade-off:</span>{" "}
                  {activeVariant.tradeOff}
                </div>
              </div>
            </div>
          </Card>
        </MotionReveal>
      </Container>
    </section>
  );
}
