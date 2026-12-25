# Phase 2 — Intent Classification

## Modular Classifier (`src/components/dashboard/chat/intent-classifier.ts`)
Exports `classifyConversationIntent({ prompt, toolId, attachments })` returning a deterministic `ClassifiedIntent`:
- `id`: `"empty" | "greeting" | "identity" | "creator" | "capabilities" | "educational" | "document-creation" | "image-generation" | "data-analysis" | "web-research" | "code-generation" | "complex-task" | "general-conversation"`
- `explicitTool`: Preserves explicit `ChatToolId` selection with top precedence.
- `requiresStructuredUi`: `true` only for tool/workflow intents (`web-research`, `code-generation`, `data-analysis`, `document-creation`, `image-generation`, `complex-task`).
- `requiresThinkingTrace`: `false` for trivial greetings, identity, creator, capabilities, and empty prompts.

Heuristic intent detection is explicitly treated as deterministic frontend routing, not live LLM inference.
