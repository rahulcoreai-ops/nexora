# 07. Research and Citations UI

## Source Citations (`src/components/dashboard/chat/research/source-citations.tsx`)
- Rendered for `web-search` and `deep-research` workflows.
- Separates **Sourced Summary** from **Generated Interpretation** in a clean two-column layout.
- Displays numbered citation chips (`[1]`, `[2]`) with domain labels; clicking any chip toggles an expandable **Source Detail Card** showing title, domain, excerpt, and inspect link.
- Includes an explicit **Demo Reference Preview** badge and caveat notice stating that no live search provider is connected.
