# 16. Next-Phase Recommendations

1. **Live AI Gateway Integration (Backend Phase)**: Replace `generateMockAssistantPayload` and `buildGenerativePayloadForPrompt` with streaming Server-Sent Events / AI SDK tool-calling endpoints while keeping the exact `GenerativeMessagePayload` UI contracts.
2. **Real Web Search & Citation Grounding**: Connect a live search/RAG provider so `SourceCitation` items carry verified external URLs and real retrieval excerpts.
3. **Real Image Generation Provider**: Wire `ImageGenerationRequest` to a live image model API and persist generated assets to object storage.
4. **Server-Persisted Approval Audit Log**: Persist `ApprovalRequest` decisions (`completed`, `cancelled`, `expired`) per conversation in the database when backend persistence is introduced.
