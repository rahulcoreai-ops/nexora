# NEXORA — Conversation Identity & Message Interaction Upgrade (V2)
## 01. Implementation Overview

### Scope
Frontend-only upgrade to NEXORA's Customer Dashboard conversation identity and user message interaction model, preserving `DemoUserProvider`, `localStorage` persistence, `/dashboard/chat/{publicChatId}` routing, and the single River of Intelligence canvas.

### Key Deliverables
1. **UUID v4 Public Chat ID (`src/lib/demo/chat-id.ts`, `src/data/demo/demo-dataset.json`)**:
   - Replaced `nx_chat_` prefixed IDs with standard RFC 4122 UUID v4 identifiers generated via `crypto.randomUUID()` (with `crypto.getRandomValues()` fallback).
   - Migrated all 36 demo conversations in `src/data/demo/demo-dataset.json` to unique UUID v4 `publicChatId` values while keeping internal `id` and `userId` values isolated.
2. **Quiet Conversation Header (`src/components/dashboard/chat/conversation-thread.tsx`)**:
   - Displays the UUID v4 `Chat ID` inside a quiet Vayu UI `Badge` with single-line `whitespace-nowrap` mobile layout, narrow-screen truncation, and a Vayu UI `Tooltip` (`"Copy conversation ID"` / `"Copied"`).
3. **User Message Hover Toolbar & Mobile `...` Menu (`src/components/dashboard/chat/conversation-message.tsx`)**:
   - Desktop (`sm:` and above): hover/focus-revealed toolbar with `Copy`, `Share` (`navigator.share()` + privacy-preserving clipboard fallback), and `Edit`.
   - Mobile (`< sm`): compact `...` menu button opening a role="menu" popover that dismisses on outside pointer tap or `Escape`.
4. **In-Place Edit & Resend (`src/lib/demo/demo-user-context.tsx`, `src/components/dashboard/dashboard-workspace-app.tsx`)**:
   - `editDemoUserMessage` updates the target user prompt in place, removes stale subsequent assistant/user messages, appends a fresh assistant placeholder, and preserves `publicChatId`, `selectedTool`, and `modelId` without creating a duplicate conversation.
