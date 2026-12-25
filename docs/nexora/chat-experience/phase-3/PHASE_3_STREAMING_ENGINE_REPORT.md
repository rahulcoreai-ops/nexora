# Phase 3 — Streaming Engine Report

- **Protocol**: Server-Sent Events (`text/event-stream`) emitting typed JSON `AIStreamEvent` frames (`status`, `text`, `tool-execution`, `citations`, `approval`, `done`, `error`).
- **Client Consumption (`DashboardWorkspaceApp.runLiveStreamForAssistant`)**:
  - Uses `fetch` + `ReadableStream` `TextDecoder` + `AbortController`.
  - Updates `streamOverlay` incrementally chunk-by-chunk with `StreamingCursor`.
  - Supports immediate `Stop Generation` via `liveAbortRef.current?.abort()`, network error recovery, and `GenerationErrorState` retry without creating duplicate assistant messages.
