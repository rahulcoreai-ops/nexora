# CHAT COMPONENT QA

## 1. Scenarios Verified (`refinement-qa.mjs` & `src/tests/dashboard.test.tsx`)
- **A:** Select `Web Search`, close menu → pill (`Tool: Web Search`) remains and menu shows `aria-checked="true"`.
- **B:** Submit two separate prompts → `Web Search` remains active for both.
- **C:** Switch to `Code` → replaces `Web Search`.
- **D:** Clear tool → returns to default mode (`null`).
- **E:** Reload page and reopen conversation → `Web Search` restored from `localStorage`.
- **F:** Click `New Chat` → `selectedTool` cleared (`null`).
- **G:** Select `Image Generation` → studio opens, generates deterministic previews, supports lightbox/inspect/download/regenerate.
- **I:** `RightContextualPanel` & `ArtifactPanel` open, expand, copy, download, and close cleanly.
