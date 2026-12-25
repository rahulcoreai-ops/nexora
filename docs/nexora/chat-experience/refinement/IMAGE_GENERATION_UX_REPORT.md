# IMAGE GENERATION UX REPORT

## 1. Frontend-Only Studio (`src/components/dashboard/chat/image-generation-panel.tsx`)
- **Inputs:** Prompt input (pre-populated from composer when available), Style (`Obsidian Glass`, `Editorial Minimal`, `Architectural Render`, `Abstract Particle`), Aspect Ratio (`1:1`, `16:9`, `9:16`, `4:3`, `3:2`), Size (`512x512`, `1024x1024`, `1280x720`), Output Count (`1`, `2`, `4`).
- **Clear Labelling:** `Demo Preview (No Live API)` badge; deterministic local SVG previews via `buildDeterministicDemoImageUrl()`.
- **Actions:** `Generate Preview`, click-to-open **Lightbox** (`image-lightbox` dialog), `Download` (`.svg`), `Regenerate`, and `Inspect` (opens preview in `RightContextualPanel` Artifact Preview).
