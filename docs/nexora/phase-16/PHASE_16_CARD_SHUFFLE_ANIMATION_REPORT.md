# NEXORA Phase 16 — Card Shuffle Animation Report

## 1. Coordinated 6-Card Deck Motion
All six cards participate in a continuous modular depth-slot rotation (`depthSlot = (index - activeIndex + 6) % 6`):
- **Slot 0 (Foreground):** Largest scale (`1.0`), full opacity (`1.0`), highest `zIndex` (`60`), Muted Chartreuse active border & glow.
- **Slots 1–5 (Receding Stack):** Graduated `x`, `y`, `scale`, `rotateY`, `opacity`, and `zIndex` (`50 → 40 → 30 → 20 → 10`) using pure GPU-composited transforms (`x`, `y`, `scale`, `rotateY`, `opacity`) via `motion/react`.
- When the foreground card advances, it moves smoothly to the back of the stack (`slot 0 → slot 5`) while the next card steps forward (`slot 1 → slot 0`) and all intermediate cards shift forward one depth slot in unison.

## 2. Timing & Spring Calibration
- **Foreground Hold (`AUTO_CYCLE_INTERVAL_MS`):** `2750 ms` (~2.75 seconds per foreground card).
- **Spring Physics (`CARD_TRANSITION`):** `type: "spring"`, `stiffness: 115`, `damping: 21`, `mass: 0.95` (~750–850 ms smooth settle with zero aggressive bounce).
- **Seamless Loop:** Modular indexing wraps `5 (Prompt Library) → 0 (Beginner)` continuously without layout shifts.
