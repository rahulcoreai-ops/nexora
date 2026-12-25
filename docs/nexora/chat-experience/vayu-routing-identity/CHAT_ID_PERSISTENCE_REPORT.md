# CHAT ID PERSISTENCE REPORT

## 1. Dataset & LocalStorage Integration
- Assigned unique 128-bit CSPRNG `publicChatId` values to all `36` conversations in `src/data/demo/demo-dataset.json`.
- `validateDemoDataset()` (`src/lib/demo/demo-data.ts`) enforces format (`isValidPublicChatId`) and uniqueness across the dataset.
- `sanitizeLocalDemoStorage()` (`src/lib/demo/demo-data-utils.ts`) preserves valid `publicChatId` values across reloads and upgrades any legacy cached conversations without a `publicChatId`.
- `createDemoConversation()` (`src/lib/demo/demo-user-context.tsx`) generates a fresh, collision-checked `publicChatId` for every new chat and binds `selectedToolByConversationId` to `id`.

## 2. Verified Persistence
- `vayu-routing-qa.mjs` verified:
  - Welcome screen renders `0` Chat ID pills (`welcomeHasNoChatId: true`).
  - Reloading `/dashboard/chat/nx_chat_tzo7uEZy-id-ESiX0ecShw` restores the exact same conversation and Chat ID (`chatIdRestoredAfterReload: true`).
  - Creating a second chat generates a distinct ID (`nx_chat_A2eKdif2vxgJVkb2Nubpdw`, `uniqueIds: true`).
