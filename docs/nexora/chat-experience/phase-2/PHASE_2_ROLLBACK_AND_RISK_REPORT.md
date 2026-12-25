# Phase 2 — Rollback and Risk Report

## Low-Risk Modular Boundaries
- **Intent Classifier (`intent-classifier.ts`)**: Pure function with zero side effects; easily replaceable by a server-side intent/router or LLM tool-calling stream in Phase 3.
- **Orchestrator (`generative-response-renderer.tsx`)**: Decoupled from `DemoUserContext` and `localStorage` schema; `demo-dataset.json` and UUID v4 `publicChatId` routing remain untouched.
- **Rollback**: Reverting `ConversationMessage` to inline rendering or `mock-chat-engine.ts` to the previous version requires no data migration.
