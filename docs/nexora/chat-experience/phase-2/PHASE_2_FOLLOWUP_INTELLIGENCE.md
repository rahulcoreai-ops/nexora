# Phase 2 — Follow-Up Intelligence

## Contextual `FollowUpSuggestions`
Every intent in `generateMockAssistantPayload` now emits at most 3 relevant, non-generic follow-up actions:
- **React Educational**: `Show a practical React example`, `Explain React hooks`, `Compare React with Vue`.
- **Business Plan**: `Create a financial forecast`, `Prepare an executive summary`, `Create a pitch deck`.
- **Research**: `Compare the sources`, `Explore a related topic`, `Summarize the findings`.
- **Code**: `Add unit tests for buildStructuredPlan`, `Refactor with Zod validation`, `Explain the TypeScript types`.

Clicking any suggestion submits it inside the active conversation while preserving `selectedToolId`.
