# 09. Human Approval Workflow

## `ApprovalCard` (`src/components/dashboard/chat/generative/approval-card.tsx`)
- Surfaced for consequential demo actions such as `code` modifications and `create-document` workspace saves.
- Displays action title, summary, target label, risk level badge (`low`, `medium`, `high`), and workflow status badge (`Awaiting Approval`, `Approved (Local UI State)`, `Cancelled`, `Approval Expired`).
- Provides `Cancel` and `Approve` controls when `awaiting-approval`; clicking updates local UI state only and displays an explicit notice that no disk or external operations were performed.
