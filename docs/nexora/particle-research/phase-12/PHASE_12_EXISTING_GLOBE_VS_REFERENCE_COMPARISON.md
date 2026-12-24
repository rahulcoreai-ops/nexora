# Phase 12 — Existing Globe vs Reference Comparison

| Aspect | Previous NEXORA Globe | 21st.dev `@ln-dev7` Reference | Phase 12 Integrated Result |
| :--- | :--- | :--- | :--- |
| **Distribution** | Fibonacci base + `0.22` filament wave + `0.38` random phi + `0.52` equatorial pinch | Clean uniform Fibonacci sphere (`y = 1 - 2i/(N-1)`) | Crisp Fibonacci surface (`±0.02` micro-jitter, tight `0.992 ± 0.012` core shell) |
| **Shell Depth** | Wide radial scatter (`0.72–1.08` secondary, `1.07–1.25` foreground) | Surface dots + `0.985R` faint inner sphere (`opacity: 0.06`) | Tight shell (`0.94–1.06`) + faint `0.985R` inner depth sphere (`opacity: 0.055/0.04`) |
| **Orbit Rings** | None | Two tilted `TorusGeometry` rings (`1.175R`, `1.30R`) | Dual morph-synced `TorusGeometry` rings (`RiverGlobeRings`) dissolving with `morphProgress` |
| **Axial Tilt** | `0.24 rad` pitch | `[0.4, 0, 0.15]` 3D tilt | `[0.4, 0, 0.15]` 3D tilt in both `RIVER_VERTEX_SHADER` and `RiverGlobeRings` |
| **Theme Colors** | Chartreuse / Ivory / Olive | `--primary` & `--muted-foreground` | NEXORA `RIVER_3D_THEME_PALETTES` (Obsidian/Ivory/Chartreuse/Olive) |
| **Morph Support** | `THREE.Points` `morphProgress` `[0..1]` | Standalone static globe | Full reversible `Globe <-> River` morph preserved on single `<Canvas>` |
