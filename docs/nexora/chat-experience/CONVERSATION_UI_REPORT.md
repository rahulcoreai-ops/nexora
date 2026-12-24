# CONVERSATION UI REPORT

## 1. Welcome & Conversation States
- **Welcome State:** Preserves `DashboardWelcome` (`Welcome to NEXORA`, `How can I help you today?`, 4 product cards, suggestion chips, River background, and sidebar).
- **Conversation State:** Submitting a prompt transitions cleanly into `ConversationThread`, shows the user message immediately, streams the assistant reply word-by-word (or instantaneously under `prefers-reduced-motion`), and exposes a floating `Latest` scroll-to-bottom button when scrolled up.

## 2. Message Capabilities & Markdown
- **User Prompt Editing:** `Edit prompt` inline textarea with `Cancel` and `Save & Resend`.
- **Assistant Actions:** `Copy`, `Regenerate`, `Helpful` / `Not helpful`, `Export .md`, `Expand`/`Collapse` for responses > 900 chars, and `Open Artifact`.
- **Markdown Rendering (`Streamdown`):** Supports H1–H6, lists, tables, links, inline code, Shiki syntax-highlighted code blocks (`github-light` / `github-dark`), KaTeX math, and Mermaid diagrams.
