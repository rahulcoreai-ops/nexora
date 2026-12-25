# Phase 3 — AI Provider Architecture

- **Provider Abstraction (`src/lib/ai/ai-provider.ts`)**: Defines `AIProviderAdapter`, `AIStreamEvent`, `AIProviderStatus`, `AIChatMessage`, `AIToolDefinition`, and `AIImageGenerationRequest`.
- **Adapters (`src/lib/ai/provider-registry.ts`)**:
  - `openAICompatibleAdapter`: Uses `OPENAI_API_KEY` (and optional `OPENAI_BASE_URL`, `OPENAI_MODEL`, `OPENAI_IMAGE_MODEL`) via native `fetch` SSE streaming & `/images/generations`.
  - `geminiAdapter`: Uses `GEMINI_API_KEY` (and optional `GEMINI_MODEL`) via Gemini `streamGenerateContent?alt=sse`.
  - `tavily-search`: Configured via `TAVILY_API_KEY`.
- **Model Registry (`src/lib/ai/model-registry.ts`)**: Maps `nexora-adaptive`, `gpt-4o`, and `gemini-2.5-flash` to token budgets and capabilities.
- **Current Environment Status**: `.env.local` has no live provider keys configured yet (`BLOCKED BY CONFIGURATION` for live external inference).
