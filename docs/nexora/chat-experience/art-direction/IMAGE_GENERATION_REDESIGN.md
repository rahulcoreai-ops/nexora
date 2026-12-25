# IMAGE GENERATION REDESIGN

## 1. Contextual Workflow Fix
- Selecting `Image Generation` in `DashboardComposer` (`dashboard-composer.tsx`) now sets `selectedTool = "image-generation"` and closes the menu **without** floating a panel over the Welcome screen.
- Submitting an image prompt transitions into Conversation State, renders the contextual `ImageGenerationPanel` (`dashboard-workspace-app.tsx`), and pre-populates the submitted prompt (`initialPrompt`).

## 2. Gallery & Lightbox Refinements (`image-generation-panel.tsx`)
- Changed gallery grid from `lg:grid-cols-4` to `sm:grid-cols-2` so 2 generated previews fill the workspace row evenly with zero empty columns.
- Preserved `Demo Preview (No Live API)` disclosure, aspect ratios (`1:1`, `16:9`, `9:16`, `4:3`, `3:2`), `Inspect` (Artifact Panel), `Download`, `Regenerate`, and click-to-open `image-lightbox`.
