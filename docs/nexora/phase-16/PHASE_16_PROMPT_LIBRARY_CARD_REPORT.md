# NEXORA Phase 16 — Prompt Library Card Report

## 1. Card Specification
Added **Prompt Library** as the sixth card (`06`) in `ACADEMY_DECK_CARDS` inside `src/components/marketing/academy-section.tsx`:
- **ID:** `prompt-library`
- **Number:** `06`
- **Title:** `Prompt Library`
- **Description:** `Explore structured, reusable AI prompts.`
- **Icon:** `"book-open-text"` via `AnimatedIcon`
- **Route Target:** `/prompt-library`
- **Accent & Surface:** Uses the exact same `.nx-academy-depth-card` / `.nx-academy-depth-card-active` Liquid Glass surfaces, Muted Chartreuse border/glow, typography, and responsive dimensions (`106×138` mobile, `130×168` tablet, `140×186` desktop) as cards `01`–`05`.

## 2. Interaction & Safe Navigation
- Rendered via `MotionLink = motion.create(Link)` (`next/link`) when `card.href` is defined, providing standard App Router client navigation to `/prompt-library`.
- Hovering the card stack pauses the shuffle loop (`onHoverChange(true)`), preventing cards from shifting unexpectedly under the pointer before click.
- Accessible label: `Open Prompt Library (06)`.
