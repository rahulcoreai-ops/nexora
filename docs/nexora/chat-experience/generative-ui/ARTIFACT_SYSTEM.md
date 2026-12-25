# 10. Artifact System

## Artifact & Contextual Preview
- `DemoArtifact` / `GenerativeArtifact` supports `code`, `document`, `table`, `chart`, `diagram`, and `image` kinds.
- `RightContextualPanel` (`src/components/dashboard/chat/right-contextual-panel.tsx`) and `ArtifactPanel` (`src/components/dashboard/chat/artifact-panel.tsx`) render Streamdown code/markdown, tabular/chart previews, and image previews with `Copy`, `Download`, and full-screen/drawer responsiveness.
- Tool workflows (`code`, `create-document`, `deep-research`, `image-generation`) automatically attach structured artifacts and allow reopening from `MessageActions` (`Open Artifact`) or `ImageGenerationPanel` (`Inspect`).
