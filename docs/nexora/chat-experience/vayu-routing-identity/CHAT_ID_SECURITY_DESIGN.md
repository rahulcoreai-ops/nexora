# CHAT ID SECURITY DESIGN

## 1. CSPRNG Identifier Generation (`src/lib/demo/chat-id.ts`)
- **Format:** `nx_chat_<22+ base64url chars>` (e.g. `nx_chat_tzo7uEZy-id-ESiX0ecShw`).
- **Entropy:** 128 bits (`new Uint8Array(16)`) via `globalThis.crypto.getRandomValues()`, encoded with URL-safe base64url (`[A-Za-z0-9_-]`).
- **Collision Check:** `generatePublicChatId(existingIds)` checks against all active `publicChatId` values before returning.
- **No Sensitive Data:** `Math.random()`, sequential integers, `userId`, and `email` are never used or encoded.

## 2. Authorization & Isolation
- `publicChatId` is an opaque routing identifier, not an authorization credential.
- `getDemoConversationById(userId, idOrPublicId)` and `DashboardWorkspaceApp` always enforce `c.userId === activeUserId` (or `session.sub`).
- Cross-user or nonexistent `publicChatId` lookups return `null` and render the `Conversation not found` Vayu UI `Alert`.
