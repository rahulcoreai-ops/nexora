# 02. UUID v4 Chat ID Migration Report

## Summary
Replaced the visible `nx_chat_` public Chat ID prefix with standard UUID v4 identifiers (`xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`).

## Changes
- **`src/lib/demo/chat-id.ts`**:
  - `generatePublicChatId(existingIds?: ReadonlySet<string>): string` now generates UUID v4 values using `crypto.randomUUID()` (with `crypto.getRandomValues()` fallback) and checks uniqueness against `existingIds`.
  - `isValidPublicChatId(value: string): boolean` validates against `UUID_V4_REGEX`.
- **`src/data/demo/demo-dataset.json`**:
  - Migrated all 36 conversation records to unique UUID v4 `publicChatId` values (e.g. `d825b607-ecab-45ac-97f4-5f9a9abf686d`).
  - Internal `id` (`demo-conv-*`) and `userId` (`demo-customer-*`) fields remain internal and are never exposed in the URL or visible Chat ID pill.

## Verification
- Unit tests in `src/tests/dashboard.test.tsx` verify 50 generated IDs match UUID v4 format, do not start with `nx_chat_`, do not leak `rahul` or `demo-conv`, and enforce cross-user isolation.
- Production `next build` and Playwright QA confirmed `/dashboard/chat/d825b607-ecab-45ac-97f4-5f9a9abf686d` resolves cleanly.
