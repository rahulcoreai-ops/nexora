# Phase 2.1 — Streaming UX Report

## `StreamingCursor` (`src/components/dashboard/chat/streaming-cursor.tsx`) & `MarkdownRenderer`
- Added a subtle `StreamingCursor` (`Generating…`) rendered only while `isStreaming` is `true`, respecting `useReducedMotion()`.
- Preserved Streamdown 2.8.4 (`code`, `math`, `mermaid`) with horizontal-scroll code blocks (`overflow-x-auto`) and zero whole-response re-animations.
- Kept `Stop Generation` active during streaming and `Regenerate` available after completion.
