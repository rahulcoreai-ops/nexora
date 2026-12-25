import type { ApprovalRequest } from "@/components/dashboard/chat/chat-types";
import { AIGatewayError } from "@/lib/ai/errors/ai-error";

interface StoredApproval {
  userId: string;
  request: ApprovalRequest;
  expiresAt: number;
}

const APPROVAL_TTL_MS = 15 * 60 * 1000;
const approvalStore = new Map<string, StoredApproval>();

export function createServerApproval(params: {
  userId: string;
  title: string;
  summary: string;
  targetLabel: string;
  riskLevel: "low" | "medium" | "high";
}): ApprovalRequest {
  const id = `appr-${crypto.randomUUID()}`;
  const request: ApprovalRequest = {
    id,
    title: params.title,
    summary: params.summary,
    targetLabel: params.targetLabel,
    riskLevel: params.riskLevel,
    status: "awaiting-approval",
    demoNotice:
      "Server-tracked approval: decision is validated against your authenticated session.",
  };
  approvalStore.set(id, {
    userId: params.userId,
    request,
    expiresAt: Date.now() + APPROVAL_TTL_MS,
  });
  return request;
}

export function resolveServerApproval(params: {
  approvalId: string;
  userId: string;
  decision: "approve" | "cancel";
}): ApprovalRequest {
  const entry = approvalStore.get(params.approvalId);
  if (!entry || entry.userId !== params.userId) {
    throw new AIGatewayError(
      "VALIDATION_ERROR",
      "Approval request not found for this user.",
    );
  }

  if (Date.now() > entry.expiresAt) {
    entry.request = { ...entry.request, status: "expired" };
    return entry.request;
  }

  if (entry.request.status !== "awaiting-approval") {
    return entry.request;
  }

  entry.request = {
    ...entry.request,
    status: params.decision === "approve" ? "completed" : "cancelled",
  };
  return entry.request;
}

export function getServerApproval(
  approvalId: string,
  userId: string,
): ApprovalRequest | null {
  const entry = approvalStore.get(approvalId);
  if (!entry || entry.userId !== userId) return null;
  if (Date.now() > entry.expiresAt && entry.request.status === "awaiting-approval") {
    entry.request = { ...entry.request, status: "expired" };
  }
  return entry.request;
}

export function clearServerApprovalsForTests(): void {
  approvalStore.clear();
}
