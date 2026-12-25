# Phase 3 — Approval Workflow Report

- **`src/lib/ai/approvals/approval-store.ts` & `POST /api/ai/approve`**:
  - Server-side `approvalStore` tracks `awaiting-approval`, `completed`, `cancelled`, and `expired` (15-minute TTL) states per `userId` and `approvalId`.
  - Rejects cross-user approval attempts (`VALIDATION_ERROR`).
  - `ApprovalCard` (`src/components/dashboard/chat/generative/approval-card.tsx`) calls `POST /api/ai/approve` for server-tracked approvals.
