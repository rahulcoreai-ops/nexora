"use client";

import { useEffect, useState } from "react";
import type {
  DemoArtifact,
  ThinkingTrace,
} from "@/components/dashboard/chat/chat-types";
import { MarkdownRenderer } from "@/components/dashboard/chat/markdown-renderer";
import { ThinkingPanel } from "@/components/dashboard/chat/thinking-panel";
import { AnimatedIcon } from "@/components/ui/animated-icon";

interface RightContextualPanelProps {
  open: boolean;
  latestThinking: ThinkingTrace | null;
  artifact: DemoArtifact | null;
  onClosePanel: () => void;
  onCloseArtifact: () => void;
  onRetryPrompt?: () => void;
}

export function RightContextualPanel({
  open,
  latestThinking,
  artifact,
  onClosePanel,
  onCloseArtifact,
  onRetryPrompt,
}: RightContextualPanelProps) {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [expandedModal, setExpandedModal] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (expandedModal) {
        setExpandedModal(false);
      } else if (typeof window !== "undefined" && window.innerWidth < 1024) {
        onClosePanel();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, expandedModal, onClosePanel]);

  if (!open) return null;

  const handleCopy = async () => {
    if (!artifact) return;
    try {
      await navigator.clipboard.writeText(artifact.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const handleDownload = () => {
    if (!artifact) return;
    if (artifact.kind === "image" && artifact.imageUrl) {
      const a = document.createElement("a");
      a.href = artifact.imageUrl;
      a.download = `${artifact.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "nexora-image"}.svg`;
      a.click();
      return;
    }
    const ext =
      artifact.kind === "code"
        ? artifact.language === "typescript"
          ? "ts"
          : "txt"
        : "md";
    const blob = new Blob([artifact.content], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${artifact.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "nexora-artifact"}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 1500);
  };

  let chartData: { labels: string[]; values: number[] } | null = null;
  if (artifact?.kind === "chart") {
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

  const renderArtifactBody = () => {
    if (!artifact) {
      return (
        <div className="rounded-2xl border border-dashed border-nx-border/75 bg-nx-bg/40 p-4 text-[12px] text-nx-text-muted">
          No active artifact yet. Use <span className="text-nx-text-primary">Code</span>,{" "}
          <span className="text-nx-text-primary">Create Document</span>,{" "}
          <span className="text-nx-text-primary">Deep Research</span>, or{" "}
          <span className="text-nx-text-primary">Image Generation</span> to preview
          outputs here.
        </div>
      );
    }

    if (artifact.kind === "image" && artifact.imageUrl) {
      return (
        <div className="space-y-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={artifact.imageUrl}
            alt={artifact.title}
            className="w-full rounded-xl border border-nx-border/75"
          />
          <p className="text-[11.5px] text-nx-text-secondary">{artifact.content}</p>
        </div>
      );
    }

    if (artifact.kind === "chart" && chartData) {
      return (
        <div className="space-y-2.5 rounded-xl border border-nx-border/75 bg-nx-bg/60 p-3.5">
          <p className="text-[11.5px] font-medium text-nx-text-secondary">
            Metric Comparison (Demo Preview)
          </p>
          {chartData.labels.map((label, i) => {
            const val = chartData.values[i] ?? 0;
            return (
              <div key={label} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span>{label}</span>
                  <span className="font-mono text-nx-accent">{val}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-nx-surface-elevated">
                  <div
                    className="h-full rounded-full bg-nx-accent"
                    style={{ width: `${Math.min(100, Math.max(0, val))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    if (artifact.kind === "code") {
      return (
        <MarkdownRenderer
          content={`\`\`\`${artifact.language ?? "typescript"}\n${artifact.content}\n\`\`\``}
        />
      );
    }

    return <MarkdownRenderer content={artifact.content} />;
  };

  return (
    <>
      <aside
        data-testid="right-contextual-panel"
        aria-label="Thinking, Activity, and Artifact Preview"
        className="fixed inset-0 z-40 flex flex-col bg-nx-bg/95 backdrop-blur-xl lg:static lg:z-auto lg:w-[360px] lg:shrink-0 lg:border-l lg:border-nx-border/65 lg:bg-nx-bg-secondary/65 xl:w-[410px]"
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-nx-border/65 px-4">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-nx-accent">
            Workspace Context
          </span>
          <button
            type="button"
            onClick={onClosePanel}
            aria-label="Collapse right panel"
            data-testid="right-panel-close"
            className="cursor-pointer rounded-lg p-1.5 text-nx-text-secondary hover:bg-nx-surface-elevated hover:text-nx-text-primary"
          >
            <AnimatedIcon name="x" size={15} animated={false} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {/* 1. Thinking & Activity */}
          <section aria-label="Thinking and Activity">
            <p className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-nx-text-muted">
              Thinking & Activity
            </p>
            {latestThinking ? (
              <ThinkingPanel trace={latestThinking} onRetry={onRetryPrompt} />
            ) : (
              <div className="rounded-xl border border-nx-border/70 bg-nx-bg/40 px-3 py-2.5 text-[12px] text-nx-text-secondary">
                Ready for your next prompt. Activity steps will stream here during
                generation.
              </div>
            )}
          </section>

          {/* 2. Artifact Preview */}
          <section
            aria-label="Artifact Preview"
            data-testid={artifact ? "artifact-panel" : "artifact-panel-empty"}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-nx-text-muted">
                  Artifact Preview
                </p>
                {artifact ? (
                  <p className="truncate text-[13px] font-semibold text-nx-text-primary">
                    {artifact.title}
                  </p>
                ) : null}
              </div>

              {artifact ? (
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setExpandedModal(true)}
                    className="cursor-pointer rounded-md border border-nx-border-strong px-2 py-0.5 text-[10.5px] text-nx-text-secondary hover:text-nx-text-primary"
                  >
                    Expand
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="cursor-pointer rounded-md border border-nx-border-strong px-2 py-0.5 text-[10.5px] text-nx-text-secondary hover:text-nx-text-primary"
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="cursor-pointer rounded-md border border-nx-border-strong px-2 py-0.5 text-[10.5px] text-nx-text-secondary hover:text-nx-text-primary"
                  >
                    {downloaded ? "Saved" : "Download"}
                  </button>
                  <button
                    type="button"
                    onClick={onCloseArtifact}
                    aria-label="Close artifact preview"
                    data-testid="artifact-panel-close"
                    className="cursor-pointer rounded-md p-1 text-nx-text-muted hover:text-nx-text-primary"
                  >
                    <AnimatedIcon name="x" size={13} animated={false} />
                  </button>
                </div>
              ) : null}
            </div>

            {renderArtifactBody()}
          </section>
        </div>
      </aside>

      {expandedModal && artifact ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Expanded artifact view"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExpandedModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <div className="nx-auth-card-glass flex max-h-[85dvh] w-full max-w-3xl flex-col rounded-2xl p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-nx-border/60 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-nx-accent">
                  {artifact.kind}
                </span>
                <h2 className="text-[15px] font-semibold text-nx-text-primary">
                  {artifact.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setExpandedModal(false)}
                aria-label="Close expanded artifact"
                className="cursor-pointer rounded-lg p-1.5 text-nx-text-secondary hover:text-nx-text-primary"
              >
                <AnimatedIcon name="x" size={16} animated={false} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderArtifactBody()}</div>
          </div>
        </div>
      ) : null}
    </>
  );
}
