# RESPONSIVE AND THEME QA

## 1. Functional & 9-Viewport Dark/Light Verification (`chat-qa.mjs`)
Verified against `next start` (`127.0.0.1:3108`):
- **Functional Flow:** Signed in as Rahul, selected `Code` tool, submitted prompt, verified `thinking-panel`, `nx-markdown-renderer`, `artifact-panel`, closed artifact, opened `image-generation-panel`, generated preview (`functionalChatVerified: true`).
- **18/18 Viewport × Theme Runs:** `1920x1080`, `1728x1117`, `1440x900`, `1280x800`, `1024x768`, `768x1024`, `430x932`, `390x844`, `360x780` in both `dark` and `light` themes:
  - `allNoOverflow: true`
  - `allZeroErrors: true`
