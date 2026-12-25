# Phase 3 — Recommendations

1. **Streaming Backend Gateway**: Replace `mock-chat-engine.ts` with a real streaming LLM API (e.g., Vercel AI SDK / Server-Sent Events) emitting typed `GenerativeMessagePayload` tool-call events into `GenerativeResponseRenderer`.
2. **Live Search & Verified Citations**: Connect a live web/RAG search provider so `SourceCitations` displays verified external URLs and live retrieval excerpts.
3. **Persistent Generative Payloads & Approvals**: Store `generativeByMessageId` and `ApprovalRequest` audit records in a backend database alongside conversation history.
4. **Live Image Model Integration**: Connect `ImageGenerationPanel` to a production image generation API and object storage.
