# IMAGE GENERATION UI REPORT

## 1. Frontend-Only Studio (`src/components/dashboard/chat/image-generation-panel.tsx`)
- Opened via `Tools` → `Image Generation` in `DashboardComposer`.
- **Controls:** Prompt input, Style (`Obsidian Glass`, `Editorial Minimal`, `Architectural Render`, `Abstract Particle`), Aspect Ratio (`1:1`, `16:9`, `9:16`, `4:3`, `3:2`), Size (`512x512`, `1024x1024`, `1280x720`), Output Count (`1`, `2`, `4`), and `Generate Preview` button.
- **Deterministic Previews:** Uses `buildDeterministicDemoImageUrl()` to render local SVG data-URI previews with `Demo Preview (No Live API)` labeling.
- **Gallery Actions:** `Download` (`.svg`), `Regenerate`, and `Inspect` (opens the generated preview in `ArtifactPanel`).
