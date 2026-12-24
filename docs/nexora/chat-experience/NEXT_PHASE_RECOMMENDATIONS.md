# NEXT PHASE RECOMMENDATIONS

1. **Streaming AI Gateway (Backend Phase):** Replace `mock-chat-engine.ts` with a server-side SSE / ReadableStream endpoint connected to the chosen LLM provider while keeping `MarkdownRenderer` (`Streamdown`), `ThinkingPanel`, and `ArtifactPanel` unchanged.
2. **Persistent Storage Migration:** Move `localStorage` chat/artifact overlays and in-memory auth/dashboard stores to PostgreSQL with per-user `user_id` indexes.
3. **Real File & Image Pipelines:** Connect signed object-storage uploads for `AttachmentPreview` and a server-side image generation endpoint for `ImageGenerationPanel`.
4. **Generative UI Artifacts:** Re-evaluate CopilotKit or structured tool-call schemas when interactive server-driven artifacts are introduced.
