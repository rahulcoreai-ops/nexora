# Phase 3 — Tool Calling Report

- **`src/lib/ai/tools/tool-registry.ts`**: Centralized `SERVER_TOOL_REGISTRY` (`web-search`, `code`, `create-document`) with permission tiers (`standard` vs `requires-approval`).
- **Execution Flow**: Request -> Server Tool Lookup -> Permission/Config Check -> Server Execution -> Structured `ToolExecution` / `SourceCitation[]` / `ApprovalRequest` SSE events -> AI Continuation.
- Models and clients cannot execute arbitrary functions directly.
