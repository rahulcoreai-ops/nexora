# ARTIFACT PANEL REPORT

## 1. Synchronized Preview (`src/components/dashboard/chat/artifact-panel.tsx`)
- **Supported Kinds:** `code`, `document`, `table`, `chart`, `diagram`, `image`.
- **Responsive Layout:**
  - Desktop (`lg+`): Collapsible right-side panel (`lg:w-[400px] xl:w-[440px]`).
  - Mobile (`< lg`): Full-screen overlay sheet (`fixed inset-0 z-50`) with close button.
- **Capabilities:** Syntax-highlighted code via `MarkdownRenderer`, Markdown documents, metric bar charts, image inspection, and `Copy` action.
- Auto-opens when `Code`, `Create Document`, `Deep Research`, `Web Search`, or `Image Generation` → `Inspect` produces an artifact, and can be re-opened from `MessageActions` (`Open Artifact`).
