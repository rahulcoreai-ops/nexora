# 04. Generative UI Architecture

## Module Organization
Organized under `src/components/dashboard/chat/` while preserving all existing public imports and `DemoUserProvider` state:
- **`chat-types.ts`**: Strict TypeScript contracts (`WorkflowStatus`, `AgentStep`, `TaskPlan`, `ToolExecution`, `SourceCitation`, `ResearchResult`, `ApprovalRequest`, `Recommendation`, `ContextItem`, `DiffEntry`, `RecordsTableData`, `InsightMetric`, `ImageGenerationRequest`, `ImageGenerationResult`, `GenerativeArtifact`, `GenerativeMessagePayload`).
- **`mock-chat-engine.ts`**: `buildGenerativePayloadForPrompt()` emits deterministic, tool-specific payloads paired with `generateMockAssistantPayload()`.
- **`thinking/`**: `ToolExecutionCard` (`tool-execution-card.tsx`), `TaskPlan` (`task-plan.tsx`), plus upgraded `ThinkingPanel` (`thinking-panel.tsx`).
- **`research/`**: `SourceCitations` (`source-citations.tsx`).
- **`generative/`**: `ApprovalCard` (`approval-card.tsx`), `RecommendationCards`, `ContextCards`, `InsightCards`, `DiffTable`, `RecordsTable` (`generative-cards.tsx`).
- **`image-generation-panel.tsx`**: Upgraded Image Generation Studio (Demo Preview).
- **`conversation-message.tsx` & `dashboard-workspace-app.tsx`**: Renders per-message `generativeByMessageId` payloads cleanly alongside Streamdown Markdown and preserves UUID v4 Chat IDs + Copy/Share/Edit.
