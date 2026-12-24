"use client";

import { AnimatedIcon } from "@/components/ui/animated-icon";

interface MessageActionsProps {
  messageId: string;
  isCopied: boolean;
  feedback?: "up" | "down";
  isGenerating: boolean;
  isLongResponse: boolean;
  isExpanded: boolean;
  hasArtifact: boolean;
  onCopy: () => void;
  onRegenerate?: () => void;
  onFeedback: (value: "up" | "down") => void;
  onExportMarkdown: () => void;
  onToggleExpand: () => void;
  onOpenArtifact?: () => void;
}

export function MessageActions({
  messageId,
  isCopied,
  feedback,
  isGenerating,
  isLongResponse,
  isExpanded,
  hasArtifact,
  onCopy,
  onRegenerate,
  onFeedback,
  onExportMarkdown,
  onToggleExpand,
  onOpenArtifact,
}: MessageActionsProps) {
  return (
    <div
      data-testid={`message-actions-${messageId}`}
      className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-nx-border/50 pt-2 text-[11px] text-nx-text-secondary"
    >
      <button
        type="button"
        onClick={onCopy}
        className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-nx-surface-elevated hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
      >
        <AnimatedIcon
          name={isCopied ? "check" : "copy"}
          size={12}
          animated={false}
        />
        <span>{isCopied ? "Copied" : "Copy"}</span>
      </button>

      {onRegenerate ? (
        <button
          type="button"
          disabled={isGenerating}
          onClick={onRegenerate}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-nx-surface-elevated hover:text-nx-text-primary disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-nx-accent"
        >
          <AnimatedIcon name="sparkles" size={12} animated={false} />
          <span>Regenerate</span>
        </button>
      ) : null}

      <button
        type="button"
        aria-label="Helpful response"
        aria-pressed={feedback === "up"}
        onClick={() => onFeedback("up")}
        className={`cursor-pointer rounded-md px-1.5 py-0.5 hover:bg-nx-surface-elevated focus-visible:outline-2 focus-visible:outline-nx-accent ${
          feedback === "up" ? "text-nx-accent" : ""
        }`}
      >
        Helpful
      </button>

      <button
        type="button"
        aria-label="Not helpful response"
        aria-pressed={feedback === "down"}
        onClick={() => onFeedback("down")}
        className={`cursor-pointer rounded-md px-1.5 py-0.5 hover:bg-nx-surface-elevated focus-visible:outline-2 focus-visible:outline-nx-accent ${
          feedback === "down" ? "text-red-400" : ""
        }`}
      >
        Not helpful
      </button>

      <button
        type="button"
        onClick={onExportMarkdown}
        className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-nx-surface-elevated hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
      >
        <span>Export .md</span>
      </button>

      {isLongResponse ? (
        <button
          type="button"
          onClick={onToggleExpand}
          className="cursor-pointer rounded-md px-1.5 py-0.5 text-nx-accent hover:bg-nx-surface-elevated focus-visible:outline-2 focus-visible:outline-nx-accent"
        >
          {isExpanded ? "Collapse" : "Expand"}
        </button>
      ) : null}

      {hasArtifact && onOpenArtifact ? (
        <button
          type="button"
          onClick={onOpenArtifact}
          className="ml-auto cursor-pointer rounded-full border border-nx-accent/40 bg-nx-accent/10 px-2.5 py-0.5 font-medium text-nx-accent hover:bg-nx-accent/20 focus-visible:outline-2 focus-visible:outline-nx-accent"
        >
          Open Artifact
        </button>
      ) : null}
    </div>
  );
}
