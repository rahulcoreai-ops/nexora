# NEXORA Phase 16 — Academy Card Architecture

## 1. Existing Architecture Preserved
- **`src/config/site.ts`**: `ACADEMY_TIERS` remains the authoritative 5-tier curriculum definition (`beginner`, `intermediate`, `advanced`, `pro`, `master`) powering the 5 tier selector tabs and the bottom Track Dashboard panel.
- **`src/components/marketing/academy-section.tsx`**: Retains the exact heading, description, `Explore Academy` and `How It Works` CTAs, 5-tier tablist, Track Dashboard panel (`Practical Challenge`, `Prompt Exercise`, `Quiz Check`, `Milestone`), and `IntersectionObserver` + `visibilitychange` + `prefers-reduced-motion` lifecycle.
- **`src/components/marketing/academy-card-stack.tsx`**: Generalized from a 5-tier-only prop (`tiers: readonly AcademyTier[]`) to a 6-card deck prop (`cards: readonly AcademyDeckCard[]`) with 6 modular depth poses (`depthSlot` `0..5`) across `desktop`, `tablet`, and `mobile` viewports.

## 2. State Coordination (5 Curriculum Tiers + 6th Deck Card)
- `deckIndex` (`0..5`) drives the 6-card 3D depth stack:
  `0: Beginner → 1: Intermediate → 2: Advanced → 3: Pro → 4: Master → 5: Prompt Library → 0: Beginner`
- `selectedIndex` (`0..4`) drives the 5-tier Track Dashboard panel and tablist.
- Whenever `deckIndex` advances to `0..4`, `selectedIndex` syncs to `deckIndex`. When `deckIndex` reaches `5` (`Prompt Library`), `selectedIndex` remains on `Master` (`4`) so the Track Dashboard panel remains stable with zero layout shift.
- Clicking any tier tab (`01`..`05`) or any of the 5 tier cards updates both `selectedIndex` and `deckIndex` and pauses auto-cycling, preserving all existing manual interaction behavior.
