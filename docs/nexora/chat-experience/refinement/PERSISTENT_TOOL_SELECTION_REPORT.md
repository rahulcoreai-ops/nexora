# PERSISTENT TOOL SELECTION REPORT

## 1. Architecture (`src/lib/demo/demo-user-context.tsx` & `dashboard-composer.tsx`)
- `selectedToolByConversationId: Record<string, ChatToolId | null>` is stored inside `PersistedUserDemoOverlay` (`nexora.demo.state.v1` in `localStorage`) and sanitized by `sanitizeLocalDemoStorage()`.
- Supported values: `web-search`, `deep-research`, `image-generation`, `code`, `file-analysis`, `create-document`, or `null`.

## 2. Verified Rules (10/10)
1. Selecting a tool closes the menu without clearing `selectedTool`.
2. Selected tool remains active in the composer across menu close (`Escape` / outside click) and multiple messages.
3. Persistent pill (`Tool: <Label>`) with explicit clear (`×`) button.
4. Tools menu displays a check indicator (`aria-checked="true"`) on the active tool.
5. Selecting another tool replaces the previous tool.
6. Clearing the tool returns to default mode (`null`).
7. Sending messages does NOT reset `selectedTool`.
8. Persisted per conversation in `DemoUserProvider` + `localStorage`.
9. Reopening a conversation (including after `page.reload()`) restores its `selectedTool`.
10. `New Chat` starts with `selectedTool = null`.
