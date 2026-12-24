# CHAT ARCHITECTURE REPORT

## 1. Modular Component Hierarchy (`src/components/dashboard/chat/`)
- `chat-types.ts` — Shared strict TypeScript contracts (`ChatToolId`, `ThinkingTrace`, `DemoAttachment`, `DemoArtifact`, `ImageAspectRatio`, `ImageGenerationItem`).
- `mock-chat-engine.ts` — Deterministic frontend-only response, thinking-trace, artifact, and SVG image preview generator.
- `conversation-thread.tsx` — Scrollable thread container, auto-scroll, Scroll-to-bottom button, Markdown export, and `FollowUpSuggestions`.
- `conversation-message.tsx` — User & Assistant message rows with inline prompt editing, `ThinkingPanel`, `MarkdownRenderer`, and `MessageActions`.
- `message-actions.tsx` — Copy, Regenerate, Helpful/Not helpful, Export `.md`, Expand/collapse long responses, and Open Artifact.
- `markdown-renderer.tsx` — Streamdown renderer with Shiki (`github-light` / `github-dark`), KaTeX, and Mermaid.
- `thinking-panel.tsx` — Collapsible activity panel (`Understanding request` → `Searching` / `Reading files` / `Analyzing data` / `Running a tool` → `Preparing response` → `Completed` / `Failed`).
- `attachment-preview.tsx` — Image thumbnail, PDF/doc/code chips, and remove button.
- `image-generation-panel.tsx` — Frontend-only Image Generation Studio.
- `artifact-panel.tsx` — Desktop side panel & mobile sheet for Code, Document, Table, Chart, Diagram, and Image previews.
- `follow-up-suggestions.tsx` — Contextual next-prompt chips.

## 2. Integration Points
- `DashboardConversationView` delegates to `ConversationThread`.
- `DashboardComposer` integrates `AttachmentPreview`, `CHAT_TOOL_OPTIONS`, voice-input preview, and stop generation.
- `DashboardWorkspaceApp` coordinates mock streaming, `ThinkingTrace`, `ImageGenerationPanel`, and `ArtifactPanel` on top of `DemoUserProvider`.
