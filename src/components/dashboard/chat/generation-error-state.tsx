"use client";

import { AnimatedIcon } from "@/components/ui/animated-icon";

interface GenerationErrorStateProps {
  kind: "failed" | "cancelled" | "empty";
  isGenerating?: boolean;
  onRetry?: () => void;
}

export function GenerationErrorState({
  kind,
  isGenerating = false,
  onRetry,
}: GenerationErrorStateProps) {
  const title =
    kind === "failed"
      ? "Response generation failed"
      : kind === "cancelled"
        ? "Generation stopped by user"
        : "No response content was returned";

  const detail =
    kind === "failed"
      ? "Your prompt and selected tools are preserved. Retry to regenerate this response."
      : kind === "cancelled"
        ? "You can retry from the original prompt without losing your conversation."
        : "Retry to request a fresh response in this conversation.";

  return (
    <div
      role={kind === "failed" ? "alert" : "status"}
      data-testid={`generation-error-${kind}`}
      className={`mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[12px] ${
        kind === "failed"
          ? "border-red-400/40 bg-red-500/10 text-red-300"
          : "border-nx-border/75 bg-nx-surface/65 text-nx-text-secondary"
      }`}
    >
      <div className="min-w-0">
        <p className="font-medium text-nx-text-primary">{title}</p>
        <p className="text-[11px] text-nx-text-muted">{detail}</p>
      </div>
      {onRetry ? (
        <button
          type="button"
          disabled={isGenerating}
          onClick={onRetry}
          data-testid="generation-retry-btn"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-nx-border-strong bg-nx-bg/80 px-3 py-1 text-[11px] font-medium text-nx-text-primary transition-colors hover:border-nx-accent/60 hover:text-nx-accent disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-nx-accent"
        >
          <AnimatedIcon name="refresh-cw" size={11} animated={false} />
          <span>Retry</span>
        </button>
      ) : null}
    </div>
  );
}
