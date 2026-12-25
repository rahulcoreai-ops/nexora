"use client";

import type { ToolExecution } from "@/components/dashboard/chat/chat-types";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Badge } from "@/ui/components/Badge";

interface ToolExecutionCardProps {
  execution: ToolExecution;
}

export function ToolExecutionCard({ execution }: ToolExecutionCardProps) {
  const statusLabel =
    execution.status === "running"
      ? "Running"
      : execution.status === "failed"
        ? "Failed"
        : execution.status === "cancelled"
          ? "Cancelled"
          : "Completed";

  return (
    <div
      data-testid={`tool-execution-${execution.toolId}`}
      className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-nx-border/70 bg-nx-surface/65 px-3 py-2 text-[12px]"
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg border border-nx-border-strong/70 bg-nx-bg/70 text-nx-accent">
          <AnimatedIcon
            name={execution.status === "completed" ? "check" : "sparkles"}
            size={12}
            animated={false}
          />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-nx-text-primary">
              {execution.label}
            </span>
            <span className="text-nx-text-muted">·</span>
            <span className="truncate text-nx-text-secondary">
              {execution.actionText}
            </span>
          </div>
          {execution.summary ? (
            <p className="truncate text-[11px] text-nx-text-muted">
              {execution.summary}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {execution.isDemoSimulated ? (
          <Badge variant="muted" size="sm" className="font-mono text-[10px]">
            Demo
          </Badge>
        ) : null}
        <Badge
          variant={execution.status === "completed" ? "success" : "muted"}
          size="sm"
          className="font-mono text-[10px]"
        >
          {statusLabel}
        </Badge>
      </div>
    </div>
  );
}
