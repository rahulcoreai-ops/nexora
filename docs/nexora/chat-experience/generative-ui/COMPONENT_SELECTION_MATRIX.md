# 02. Component Selection Matrix & Gap Analysis

| Capability | Existing NEXORA Status | External Source Reference | Decision | Target Location |
| :--- | :--- | :--- | :--- | :--- |
| Markdown & Streaming | `MarkdownRenderer` (Streamdown 2.8.4) | Streamdown | **Reuse Directly** | `src/components/dashboard/chat/markdown-renderer.tsx` |
| UUID v4 Chat ID & Header | `chat-id.ts`, `ConversationThread` + Vayu `Badge`/`Tooltip` | Vayu UI | **Reuse Directly** | `src/components/dashboard/chat/conversation-thread.tsx` |
| User Message Copy/Share/Edit | `ConversationMessage` + Mobile `...` menu | Vayu UI `Tooltip` | **Reuse & Preserve** | `src/components/dashboard/chat/conversation-message.tsx` |
| Thinking & Agent Steps | Basic `ThinkingPanel` | Beautiful UI (`Task Plan`, `Tool Chips`, `Task Rows`), AI Native UI (`Reasoning Disclosure`, `Agent Steps`) | **Adapt & Upgrade** | `src/components/dashboard/chat/thinking/` + `thinking-panel.tsx` |
| Research & Citations | Markdown links only | AI Native UI (`Source Citations`, `Caveat`) | **Implement (Adapted)** | `src/components/dashboard/chat/research/` |
| Human-in-the-Loop Approval | Missing | Beautiful UI (`Approval Card`, `Expired Approval`), AI Native UI (`Action Approval`) | **Implement (Adapted)** | `src/components/dashboard/chat/generative/approval-card.tsx` |
| Generative Cards & Tables | Missing (only Markdown tables) | Beautiful UI (`Recommendation Card`, `Context Cards`, `Insight Cards`, `Diff Table`, `Records Table`) | **Implement (Adapted)** | `src/components/dashboard/chat/generative/` |
| Image Generation Studio | Basic `ImageGenerationPanel` (4 styles, no ref upload, no compare, no advanced params) | AI Native UI (`Parameters`, `Tone/Style` controls) | **Adapt & Upgrade** | `src/components/dashboard/chat/image-generation-panel.tsx` |
| Prompt Composer & Tools | `DashboardComposer` (persistent `selectedTool`, attachments, model selector) | AI Native UI (`Prompt Composer`, `Attachment Composer`) | **Reuse & Preserve** | `src/components/dashboard/dashboard-composer.tsx` |
| Artifact Preview & Context | `ArtifactPanel`, `RightContextualPanel` | Beautiful UI (`Code Block`) | **Reuse & Enhance** | `src/components/dashboard/chat/right-contextual-panel.tsx` |
