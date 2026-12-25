# 08. Image Generation Experience

## Upgraded `ImageGenerationPanel` (`src/components/dashboard/chat/image-generation-panel.tsx`)
- **Prompt & Reference Upload**: Multi-line `<textarea>` prompt input and local reference image upload (`<input type="file" accept="image/*">`) with preview thumbnail and clear action.
- **8 Style Presets**: `Photorealistic`, `Editorial`, `Cinematic`, `Minimalist`, `Architectural`, `Illustration`, `Abstract`, `Product Photography`.
- **Controls & Advanced Parameters**: Aspect ratio (`1:1`, `16:9`, `9:16`, `4:3`, `3:2`), size (`512x512`, `1024x1024`, `1280x720`), output count (`1`, `2`, `4`), and collapsible `Parameters` panel (`Guidance Scale` slider `1.0–15.0` and optional `Seed`).
- **Gallery, Compare & Lightbox**: `Download`, `Regenerate`, `Copy Prompt`, `Inspect` (opens in `ArtifactPanel` / `RightContextualPanel`), `Compare Variations` side-by-side view, and modal Lightbox with `Escape` and backdrop-click dismissal.
- **Honest Demo Labeling**: Clearly marked `Demo Preview (No Live API)`.
