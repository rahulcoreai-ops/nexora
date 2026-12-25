# RESPONSIVE QA

## 1. 6-Viewport × Dark & Light Matrix (`vayu-routing-qa.mjs` on `/dashboard/chat/{publicChatId}`)
All **12/12** runs passed with `allNoOverflow: true` and `allZeroErrors: true`:

| Viewport | Dark Overflow / Errors | Light Overflow / Errors |
|---|---|---|
| `1440x900` | `false` / `0` | `false` / `0` |
| `1280x800` | `false` / `0` | `false` / `0` |
| `768x1024` | `false` / `0` | `false` / `0` |
| `430x932` | `false` / `0` | `false` / `0` |
| `390x844` | `false` / `0` | `false` / `0` |
| `360x780` | `false` / `0` | `false` / `0` |

## 2. Mobile Chat ID Truncation
- `conversation-public-chat-id` uses `max-w-[118px] truncate sm:max-w-[260px]` inside `ConversationThread` with full ID accessible via Vayu UI `Tooltip` and `copy-chat-id-btn`.
- Verified visually via `chat-id-desktop-dark.png` and `chat-id-mobile-dark.png`.
