# NEXORA — UI Skills Integration & Routing Report

## 1. Installation Summary

Following Antigravity's project-level skill discovery path (`.agents/skills/`), the three selected UI Skills were installed cleanly without overwriting existing builtin plugins or installing unrelated skills indiscriminately:

| Skill | Repository Source | Installed Location | Role / Selection Reason |
| --- | --- | --- | --- |
| `ui-skills-root` | `https://github.com/ibelick/skills` (author: `ibelick`, v1.0.0) | `.agents/skills/ui-skills-root/SKILL.md` | Routing layer (`npx ui-skills start`, `categories`, `list`, `get`) selecting the smallest relevant skill subset (`<= 3`) |
| `improve-ui` | `https://github.com/ibelick/skills` | `.agents/skills/improve-ui/SKILL.md` | Read-only surface audit & design-contract verification methodology |
| `improve-animations` | `https://github.com/emilkowalski/skills` | `.agents/skills/improve-animations/SKILL.md` (with `AUDIT.md`, `PLAN-TEMPLATE.md`) | Motion audit discipline (easing, interruptibility, physicality, performance, reduced-motion) |

### CLI Exploration & Task-Specific Retrieval
Executed:
- `npx -y ui-skills start`
- `npx -y ui-skills categories` (27 categories verified, including `motion`, `visual`, `interaction`, `performance`, `accessibility`, `frontend`, `craft`, `threejs`, `debugging`)
- `npx -y ui-skills list`
- `npx -y ui-skills get kemiljk/dxe-interrogate-animation` (selected per `ui-skills-root` routing for frame-by-frame handoff & flash/scatter diagnosis)
- `npx -y ui-skills get mengto/light-threejs-backgrounds` (selected for Three.js landing-page Hero framing, text-contrast preservation, still fallback handoff, and pixel budget control)

## 2. Verification of Discovery & File Integrity

- `.agents/skills/ui-skills-root/SKILL.md` (`1,448 B`) — Verified readable
- `.agents/skills/improve-ui/SKILL.md` (`7,830 B`) + `agents/` + `references/` — Verified readable
- `.agents/skills/improve-animations/SKILL.md` (`8,778 B`) + `AUDIT.md` (`8,062 B`) + `PLAN-TEMPLATE.md` (`2,905 B`) — Verified readable

## 3. Applied Routing Selection for Phase 3.6

Per `ui-skills-root` protocol (`Prefer 1–2 narrow specific skills; never > 3`):
1. `kemiljk/dxe-interrogate-animation` -> Frame-by-frame diagnosis across `SSR HTML -> Static SVG -> WebGL Frame 1..N -> Globe Active -> Morph -> River`
2. `mengto/light-threejs-backgrounds` -> Hero copy vs 3D Globe spatial composition, pixel area caps, and readable contrast across Dark/Light
3. `.agents/skills/improve-animations/SKILL.md` + `AUDIT.md` -> Zero-layout-shift transitions, easing/physicality during Globe convergence & cross-dissolve, and `prefers-reduced-motion` fidelity
