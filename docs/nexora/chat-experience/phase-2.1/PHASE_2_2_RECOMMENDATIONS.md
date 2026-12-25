# Phase 2.2 — Recommendations

1. **Stabilize Frozen Landing E2E #18**: When landing page modifications are authorized, wait for layout settle before asserting `workspace-showcase-app` `data-demo-status="playing"` in `e2e/landing.spec.ts:532`.
2. **Real Streaming & Upload Backend**: Wire `DemoAttachment` `pending`/`ready`/`failed` states to real object storage presigned uploads and `GenerationErrorState` to live HTTP/SSE error codes in the backend integration phase.
