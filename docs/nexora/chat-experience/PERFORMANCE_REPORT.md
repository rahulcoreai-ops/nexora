# PERFORMANCE REPORT

## 1. Architecture & Bundle Discipline
- Preserved the single shared River of Intelligence ambient canvas; zero second WebGL context or particle engine added.
- Avoided installing `@assistant-ui/react` (`assistant-cloud`, `zustand`, `zod`, `safe-content-frame`) and `CopilotKit`, keeping the bundle lean with only `streamdown` + its 3 official plugins (`code`, `math`, `mermaid`).
- Mock streaming cleans up `window.clearInterval` on unmount, conversation switch, New Chat, and Stop.
- Zero idle animations when no generation is active.
