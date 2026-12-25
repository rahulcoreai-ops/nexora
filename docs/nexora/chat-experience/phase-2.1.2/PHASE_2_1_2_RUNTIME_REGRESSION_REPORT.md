# Phase 2.1.2 — Runtime Regression Report

Verified all Phase 2 and Phase 2.1 capabilities remain intact after hardening:
- UUID v4 Chat IDs & `/dashboard/chat/{uuid}` routing
- `DemoUserProvider` `localStorage` persistence & per-conversation `selectedTool`
- `ChatScrollNavigation` (Scroll to Top, Scroll to Latest, unread assistant indicator, streaming-aware scroll)
- `StreamingCursor` & `GenerationErrorState` (`failed`, `cancelled`, `empty`, `Retry`)
- `AttachmentPreview` & `DashboardComposer` drag-and-drop + validation + Lightbox
- `GenerativeResponseRenderer` (`SourceCitations`, `TaskPlan`, `ToolExecutionCard`, `ApprovalCard`, `GenerativeCards`, `ImageGenerationPanel`)
- `RightContextualPanel` (`Expand`, `Copy`, `Download`, `Escape` dismissal)
