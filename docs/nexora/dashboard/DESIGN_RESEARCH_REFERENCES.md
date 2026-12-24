# NEXORA Customer Dashboard — Design Research References

## 1. Visual Reference Authority
- **Primary Source of Truth:** Supplied NEXORA Dashboard reference (`media_1798117957285_7357a9f6.jpg`) showing:
  - Left `~345px` collapsible sidebar (`NEXORA | Adaptive AI Workspace`, chartreuse `+ New Chat`, `Search conversations...`, grouped history `Today` / `Yesterday` / `Previous 7 Days`, `View all conversations →`, bottom `AI Usage` circular meter + `Upgrade Plan`).
  - Top minimal header (`AI Workspace v` selector left; `GPT-5 v` model selector, notification bell, theme toggle, circular user avatar `R` right).
  - Centered welcome (`Welcome to NEXORA` pill, `How can I help you today?` with `help you` in `#C7F36B`, subtitle, subtle River of Intelligence wave behind).
  - Four horizontal product cards (`AI Workspace`, `Prompt Playground`, `Academy`, `Prompt Library`) with circular chartreuse arrow buttons.
  - Five quick prompt suggestion chips (`Write a blog with AI`, `Explain a concept`, `Generate an image`, `Analyze a dataset`, `More`).
  - Large rounded dark glass composer (`Message NEXORA...`, `+`, attachment, web search, advanced options, model selector, chartreuse send button).
  - Top-right expanded Profile Dropdown (`Rahul Karmakar`, `Free Explorer` badge, Workspace / Learning / Account / Support sections with `Sign Out`).

## 2. Industry Pattern Research
- **ChatGPT Workspace:** "Calm default" composer, progressive tool disclosure (`+` menu), persistent collapsible conversation rail, starter suggestion pills.
- **Linear:** Quiet chrome, dark-first hierarchy, minimal borders, collapsible sidebar micro-navigation.
- **Vercel & Stripe:** Clean workspace/model switchers, transparent usage metering (`used / total` credits) without decorative chart clutter.

## 3. Decisions Adopted & Rejected
- **Adopted:** Obsidian `#0B0D0C` / `#141816` / `#252B27` + Muted Chartreuse `#C7F36B` (and Light Ivory `#F6F7F3` / `#FFFFFF` / `#526B2D`), honest usage/AI-backend states, existing `RiverOfIntelligenceCanvas` reuse.
- **Rejected:** Purple/pink/neon-blue accents, admin analytics widgets, fabricated credit usage or fake LLM responses.
