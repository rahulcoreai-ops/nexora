# NEXORA Phase 17 — Performance Comparison (Before vs After)

Measured on production `next start` (`1440×900`, headless Chromium) via `phase17-measure.mjs`:

| Metric | Before Phase 17 | After Phase 17 | Change |
|---|---|---|---|
| Hero `#hero-heading` opacity at DCL | `1` (`248 ms`) | `1` (`257 ms`) | Preserved immediate |
| `#how-it-works` initial opacity | `0.001` | `1` | Immediately visible |
| `#how-it-works` opacity at `60px` inside viewport | `0.001` | `1` | Eliminated invisible stall |
| Time to full section visibility after scroll | `336 ms` | `22 ms` | **-93.5%** |
| Cumulative Layout Shift (CLS) across full scroll | `0.0002` | `0.0001` | Zero layout shift |
| SSR / JS-disabled visibility of all 7 sections | Hidden (`opacity: 0`) | Visible (`opacity: 1`) | Progressive enhancement |

- Uses GPU-composited `opacity` and `transform` (`translateY`, `scale`) only.
- One `IntersectionObserver` per section, disconnected immediately after first trigger (`once: true`).
