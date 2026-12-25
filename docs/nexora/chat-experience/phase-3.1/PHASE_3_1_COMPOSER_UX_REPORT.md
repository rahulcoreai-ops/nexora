# Phase 3.1 — Composer UX Report

- Added subtle character count feedback (`{value.length.toLocaleString()} / 16,000`, turning red above `15,000` chars) when composing prompts in `DashboardComposer`.
- Preserved multiline auto-resize, `Enter`/`Shift+Enter`, persistent `selectedTool` pill, model selector, drag-and-drop file validation (10 MB & extension/MIME), `pending`/`ready`/`failed` attachment states, and image attachment Lightbox.
