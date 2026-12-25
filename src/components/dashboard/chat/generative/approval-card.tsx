"use client";

import { useState } from "react";
import type { ApprovalRequest } from "@/components/dashboard/chat/chat-types";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Badge } from "@/ui/components/Badge";

interface ApprovalCardProps {
  request: ApprovalRequest;
}

export function ApprovalCard({ request }: ApprovalCardProps) {
  const [status, setStatus] = useState<ApprovalRequest["status"]>(
    request.status,
  );
  const [submitting, setSubmitting] = useState(false);

  const handleDecision = async (decision: "approve" | "cancel") => {
    if (submitting) return;
    if (request.demoNotice.includes("Server-tracked")) {
      setSubmitting(true);
      try {
        const res = await fetch("/api/ai/approve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ approvalId: request.id, decision }),
        });
        if (res.ok) {
          const json = (await res.json()) as { approval?: ApprovalRequest };
          if (json.approval) {
            setStatus(json.approval.status);
            setSubmitting(false);
            return;
          }
        }
      } catch {
        // Keep current status on network error
      }
      setSubmitting(false);
      return;
    }
    setStatus(decision === "approve" ? "completed" : "cancelled");
  };

  const isPending = status === "awaiting-approval";
  const badgeVariant =
    status === "completed"
      ? "success"
      : status === "cancelled" || status === "expired"
        ? "warning"
        : "muted";

  const statusText =
    status === "completed"
      ? "Approved (Local UI State)"
      : status === "cancelled"
        ? "Cancelled"
        : status === "expired"
          ? "Approval Expired"
          : "Awaiting Approval";

  return (
    <div
      data-testid={`approval-card-${request.id}`}
      className="mt-3 rounded-2xl border border-nx-border-strong/80 bg-nx-surface/70 p-3.5 text-[12.5px]"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-lg border border-nx-border-strong/70 bg-nx-bg/70 text-nx-accent">
            <AnimatedIcon name="shield-check" size={13} animated={false} />
          </span>
          <div>
            <p className="font-medium text-nx-text-primary">{request.title}</p>
            <p className="mt-0.5 text-[11.5px] text-nx-text-secondary">
              {request.summary}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Badge variant="muted" size="sm" className="font-mono text-[10px]">
            {request.riskLevel} risk
          </Badge>
          <Badge
            variant={badgeVariant}
            size="sm"
            data-testid={`approval-status-${request.id}`}
            className="font-mono text-[10px]"
          >
            {statusText}
          </Badge>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-nx-border/50 pt-2.5">
        <span className="font-mono text-[10.5px] text-nx-text-muted">
          Target: {request.targetLabel}
        </span>

        {isPending ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={submitting}
              data-testid={`approval-cancel-${request.id}`}
              onClick={() => void handleDecision("cancel")}
              className="cursor-pointer rounded-full border border-nx-border-strong px-3 py-1 text-[11px] text-nx-text-secondary transition-colors hover:text-nx-text-primary disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-nx-accent"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              data-testid={`approval-approve-${request.id}`}
              onClick={() => void handleDecision("approve")}
              className="cursor-pointer rounded-full bg-nx-accent px-3 py-1 text-[11px] font-semibold text-nx-accent-contrast transition-opacity hover:opacity-95 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-nx-accent"
            >
              Approve
            </button>
          </div>
        ) : null}
      </div>

      <p className="mt-2 text-[10.5px] text-nx-text-muted">
        {request.demoNotice}
      </p>
    </div>
  );
}
