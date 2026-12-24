"use client";

import { useState } from "react";
import type { DemoArtifact } from "@/components/dashboard/chat/chat-types";
import { MarkdownRenderer } from "@/components/dashboard/chat/markdown-renderer";
import { AnimatedIcon } from "@/components/ui/animated-icon";

interface ArtifactPanelProps {
  artifact: DemoArtifact | null;
  onClose: () => void;
}

export function ArtifactPanel({ artifact, onClose }: ArtifactPanelProps) {
  const [copied, setCopied] = useState(false);

  if (!artifact) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(artifact.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  let chartData: { labels: string[]; values: number[] } | null = null;
  if (artifact.kind === "chart") {
    try {
      const parsed = JSON.parse(artifact.content) as {
        labels?: string[];
        values?: number[];
      };
      if (Array.isArray(parsed.labels) && Array.isArray(parsed.values)) {
        chartData = { labels: parsed.labels, values: parsed.values };
      }
    } catch {}
  }

  return (
    <aside
      data-testid="artifact-panel"
      aria-label="Artifact Preview"
      className="fixed inset-0 z-50 flex flex-col bg-nx-bg/95 backdrop-blur-xl lg:static lg:z-auto lg:w-[400px] lg:shrink-0 lg:border-l lg:border-nx-border/65 lg:bg-nx-bg-secondary/75 xl:w-[440px]"
    >
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-nx-border/65 px-4">
        <div className="min-w-0">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-nx-accent">
            Artifact • {artifact.kind}
          </span>
          <p className="truncate text-[13.5px] font-semibold text-nx-text-primary">
            {artifact.title}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="cursor-pointer rounded-lg border border-nx-border-strong px-2.5 py-1 text-[11px] text-nx-text-secondary hover:text-nx-text-primary"
          >
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close artifact panel"
            data-testid="artifact-panel-close"
            className="cursor-pointer rounded-lg p-1.5 text-nx-text-secondary hover:bg-nx-surface-elevated hover:text-nx-text-primary"
          >
            <AnimatedIcon name="x" size={15} animated={false} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {artifact.kind === "image" && artifact.imageUrl ? (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={artifact.imageUrl}
              alt={artifact.title}
              className="w-full rounded-2xl border border-nx-border/75"
            />
            <p className="text-[12px] text-nx-text-secondary">
              {artifact.content}
            </p>
          </div>
        ) : artifact.kind === "chart" && chartData ? (
          <div className="space-y-3 rounded-2xl border border-nx-border/75 bg-nx-bg/60 p-4">
            <p className="text-[12px] font-medium text-nx-text-secondary">
              Metric Comparison (Demo Preview)
            </p>
            <div className="space-y-2.5">
              {chartData.labels.map((label, i) => {
                const val = chartData.values[i] ?? 0;
                return (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between text-[11.5px]">
                      <span>{label}</span>
                      <span className="font-mono text-nx-accent">{val}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-nx-surface-elevated">
                      <div
                        className="h-full rounded-full bg-nx-accent"
                        style={{ width: `${Math.min(100, Math.max(0, val))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : artifact.kind === "code" ? (
          <MarkdownRenderer
            content={`\`\`\`${artifact.language ?? "typescript"}\n${artifact.content}\n\`\`\``}
          />
        ) : (
          <MarkdownRenderer content={artifact.content} />
        )}
      </div>
    </aside>
  );
}
