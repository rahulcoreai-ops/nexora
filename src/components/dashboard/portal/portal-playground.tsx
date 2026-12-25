"use client";

import { useMemo, useState } from "react";
import { DASHBOARD_MODELS } from "@/lib/dashboard/types";

const TEMPLATES = [
  {
    id: "tpl-brief",
    label: "Executive Product Brief",
    system: "You are a senior product strategist. Respond with structured sections and clear trade-offs.",
    user: "Draft a concise launch brief for {{product_name}} targeting {{audience}}.",
  },
  {
    id: "tpl-code",
    label: "TypeScript Code Review",
    system: "You are a principal TypeScript engineer. Highlight edge cases and type safety.",
    user: "Review {{module_name}} for {{goal}}.",
  },
] as const;

export function PortalPlayground() {
  const [systemPrompt, setSystemPrompt] = useState<string>(TEMPLATES[0].system);
  const [userPrompt, setUserPrompt] = useState<string>(TEMPLATES[0].user);
  const [variables, setVariables] = useState<Record<string, string>>({
    product_name: "NEXORA Workspace",
    audience: "AI product teams",
  });
  const [modelId, setModelId] = useState<string>(DASHBOARD_MODELS[0].id);
  const [temperature, setTemperature] = useState(0.4);
  const [maxTokens, setMaxTokens] = useState(1024);
  const [compareOpen, setCompareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [previewOutput, setPreviewOutput] = useState<string | null>(null);

  const detectedVars = useMemo(() => {
    const matches = Array.from(userPrompt.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g));
    return Array.from(new Set(matches.map((m) => m[1])));
  }, [userPrompt]);

  const resolvedPrompt = useMemo(() => {
    return userPrompt.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_, key: string) => {
      return variables[key]?.trim() || `[${key}]`;
    });
  }, [userPrompt, variables]);

  const handleRunPreview = () => {
    setPreviewOutput(
      `Demo Preview (${modelId} · temp ${temperature.toFixed(1)} · max ${maxTokens} tokens):\n\nSystem: ${systemPrompt}\n\nResolved Prompt: ${resolvedPrompt}\n\n• Structured response preview generated locally without calling a live AI API.`,
    );
  };

  return (
    <div data-testid="portal-playground" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                setSystemPrompt(tpl.system);
                setUserPrompt(tpl.user);
                setPreviewOutput(null);
              }}
              className="cursor-pointer rounded-full border border-nx-border-strong bg-nx-surface px-3 py-1 text-[11.5px] text-nx-text-secondary hover:border-nx-accent/55 hover:text-nx-text-primary"
            >
              {tpl.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCompareOpen((v) => !v)}
            className={`cursor-pointer rounded-full border px-3 py-1 text-[11.5px] ${
              compareOpen
                ? "border-nx-accent bg-nx-accent/15 text-nx-accent"
                : "border-nx-border-strong text-nx-text-secondary"
            }`}
          >
            Compare Variants
          </button>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(resolvedPrompt);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1400);
            }}
            className="cursor-pointer rounded-full border border-nx-border-strong px-3 py-1 text-[11.5px] text-nx-text-secondary hover:text-nx-text-primary"
          >
            {copied ? "Copied" : "Copy Prompt"}
          </button>
          <button
            type="button"
            onClick={() => {
              setSavedNotice(true);
              window.setTimeout(() => setSavedNotice(false), 1600);
            }}
            className="cursor-pointer rounded-full border border-nx-border-strong px-3 py-1 text-[11.5px] text-nx-text-secondary hover:text-nx-text-primary"
          >
            {savedNotice ? "Saved Draft" : "Save Draft"}
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_0.9fr]">
        <div className="space-y-4 rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-5">
          <label className="block space-y-1.5 text-[12px]">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-nx-text-muted">
              System Instruction
            </span>
            <textarea
              rows={2}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full rounded-xl border border-nx-border-strong bg-nx-bg p-3 text-[13px] text-nx-text-primary focus:border-nx-accent focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 text-[12px]">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-nx-text-muted">
              User Prompt (use {"{{variable}}"} syntax)
            </span>
            <textarea
              rows={4}
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              className="w-full rounded-xl border border-nx-border-strong bg-nx-bg p-3 text-[13px] text-nx-text-primary focus:border-nx-accent focus:outline-none"
            />
          </label>

          {detectedVars.length > 0 ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {detectedVars.map((v) => (
                <label key={v} className="block space-y-1 text-[11.5px]">
                  <span className="font-mono text-nx-accent">{`{{${v}}}`}</span>
                  <input
                    type="text"
                    value={variables[v] ?? ""}
                    onChange={(e) =>
                      setVariables((prev) => ({ ...prev, [v]: e.target.value }))
                    }
                    className="h-8 w-full rounded-lg border border-nx-border-strong bg-nx-bg px-2.5 text-nx-text-primary"
                  />
                </label>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setSystemPrompt("");
                setUserPrompt("");
                setPreviewOutput(null);
              }}
              className="cursor-pointer rounded-full border border-nx-border-strong px-3.5 py-1.5 text-[11.5px] text-nx-text-secondary hover:text-nx-text-primary"
            >
              Clear
            </button>
            <button
              type="button"
              data-testid="playground-run-preview-btn"
              onClick={handleRunPreview}
              className="cursor-pointer rounded-full bg-nx-accent px-5 py-1.5 text-[12px] font-semibold text-nx-accent-contrast hover:bg-nx-accent-hover"
            >
              Run Demo Preview
            </button>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-5">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-nx-text-muted">
            Parameters
          </p>
          <label className="block space-y-1 text-[12px]">
            <span className="text-nx-text-secondary">Model Presentation</span>
            <select
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
              className="h-9 w-full rounded-xl border border-nx-border-strong bg-nx-bg px-3 text-nx-text-primary"
            >
              {DASHBOARD_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.badge})
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-[12px]">
            <div className="flex justify-between">
              <span className="text-nx-text-secondary">Temperature</span>
              <span className="font-mono text-nx-accent">
                {temperature.toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="w-full accent-[var(--nx-accent)]"
            />
          </label>

          <label className="block space-y-1 text-[12px]">
            <div className="flex justify-between">
              <span className="text-nx-text-secondary">Max Output Tokens</span>
              <span className="font-mono text-nx-accent">{maxTokens}</span>
            </div>
            <input
              type="range"
              min={256}
              max={4096}
              step={256}
              value={maxTokens}
              onChange={(e) => setMaxTokens(Number(e.target.value))}
              className="w-full accent-[var(--nx-accent)]"
            />
          </label>

          <div className="rounded-xl border border-nx-border/65 bg-nx-bg/55 p-3">
            <p className="font-mono text-[10px] uppercase text-nx-text-muted">
              Resolved Prompt Preview
            </p>
            <p className="mt-1 whitespace-pre-wrap text-[12px] text-nx-text-primary">
              {resolvedPrompt || "Enter a prompt to preview..."}
            </p>
          </div>
        </div>
      </div>

      {previewOutput ? (
        <div
          data-testid="playground-demo-output"
          className="rounded-2xl border border-nx-accent/40 bg-nx-surface/75 p-4 text-[12.5px]"
        >
          <p className="whitespace-pre-wrap leading-relaxed text-nx-text-primary">
            {previewOutput}
          </p>
        </div>
      ) : null}

      {compareOpen ? (
        <div className="grid gap-4 rounded-2xl border border-nx-border/75 bg-nx-surface/55 p-4 sm:grid-cols-2">
          <div>
            <p className="font-mono text-[10px] uppercase text-nx-text-muted">
              Variant A · Concise (temp 0.2)
            </p>
            <p className="mt-1 text-[12px] text-nx-text-secondary">
              Focused, deterministic outline prioritizing bullet points and metrics.
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase text-nx-accent">
              Variant B · Editorial (temp {temperature.toFixed(1)})
            </p>
            <p className="mt-1 text-[12px] text-nx-text-secondary">
              Narrative framing with trade-off analysis for {resolvedPrompt.slice(0, 48)}.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
