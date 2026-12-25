# Phase 2.1.2 — Script Rendering & Security

- **Warning Origin**: The `Encountered a script tag while rendering React component.` warning in Vitest originates from `next-themes` (`ThemeProvider`) injecting its anti-FOUC theme initialization `<script>` tag during React 19 jsdom rendering.
- **Markdown XSS Safety**: Verified via `src/tests/phase2-1-2-stability.test.tsx` that passing `<script>window.__nexoraXss = true;</script>` into `MarkdownRenderer` (`Streamdown`) produces `0` `<script>` elements in the DOM and does not execute scripts, while preserving legitimate code blocks, math, and Mermaid rendering.
