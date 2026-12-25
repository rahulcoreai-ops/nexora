# UI GAP ANALYSIS — CHAT REFINEMENT

## 1. Gaps Identified vs. NEXORA AI Workspace Reference
1. **Desktop 3-Pane Context Layout:** Previously, `ThinkingPanel` appeared only inline inside assistant bubbles and `ArtifactPanel` only appeared when an artifact existed. Added `RightContextualPanel` (`src/components/dashboard/chat/right-contextual-panel.tsx`) uniting **Thinking & Activity** and **Artifact Preview** (`Expand`, `Copy`, `Download`, `Close`) with a header `Context` toggle (`toggle-right-panel-btn`).
2. **Persistent Per-Conversation Tool Selection:** Previously, `selectedToolId` lived in local `DashboardWorkspaceApp` state and reset on reload/switch. Moved to `DemoUserProvider` (`selectedToolByConversationId`) with `localStorage` persistence.
3. **Tools Menu Check Indicator:** Added `role="menuitemradio"`, `aria-checked`, and a chartreuse check icon (`AnimatedIcon name="check"`) for the active tool in `DashboardComposer`.
4. **Image Generation Lightbox & Prompt Handoff:** Added click-to-open `image-lightbox` modal and `initialPrompt` pre-population in `ImageGenerationPanel`.
