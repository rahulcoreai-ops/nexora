# 05 — Antigravity Prompt: Audit & Dependency Setup

Copy this prompt into Antigravity after placing this documentation pack at `docs/nexora/` (or update paths to match).

---

You are the Senior Full-Stack Engineer, Frontend Architect and UI Systems Engineer for NEXORA.

## Mandatory reading
Read completely:
- `docs/nexora/README.md`
- `docs/nexora/01_PRODUCT_CONCEPT.md`
- `docs/nexora/02_SYSTEM_ARCHITECTURE.md`
- `docs/nexora/03_DESIGN_SYSTEM_AND_REFERENCES.md`
- `docs/nexora/04_ENGINEERING_STANDARDS.md`

If paths differ, locate the real files and report paths. Do not invent missing documents.

## Mission
Audit the existing repository and prepare a complete, compatible dependency/tooling setup for the NEXORA responsive web app. This is an audit-first dependency task—not permission to implement the entire product.

## Phase 1 — Reconnaissance (no modifications)
Inspect and report:
1. Repository and app structure.
2. Framework, React and TypeScript versions.
3. Package manager inferred from lockfile.
4. Existing dev/build/lint/typecheck/test scripts.
5. Styling and theme strategy.
6. UI component libraries.
7. Animation and icon packages.
8. Fonts/assets conventions.
9. Test/browser tooling.
10. Aliases, lint/format config and path conventions.
11. Baseline build/type/lint/test failures.

Do not delete files, reset the repo, overwrite configs or regenerate lockfiles.

## Phase 2 — Compatibility audit
Evaluate only what is needed:
- Next.js/React/TypeScript: preserve compatible installed versions; no major upgrade without separate plan.
- Tailwind: reuse current setup or choose compatible version.
- Motion for React: verify current API/import for installed version.
- GSAP + ScrollTrigger: only if complex scroll choreography is actually needed.
- Animated icons: verify `@animateicons/react` availability, package API, peer dependencies and license. If unsuitable, propose one alternative such as `react-useanimations` or custom SVG.
- UI primitives: reuse existing UI system; do not introduce a competing design system casually.
- Theme: prefer CSS variables and existing theme infrastructure.

For every package proposed, give exact name/version, purpose, compatibility, peer dependency impact, license, why required and whether an existing package already covers it. Check official docs/package metadata; do not guess package names or APIs.

## Phase 3 — Approval gate
Before installing, provide:
- Current dependency inventory.
- Proposed additions/removals.
- Exact versions and compatibility matrix.
- Risks and migration notes.
- Exact install commands using the current package manager.

STOP and wait for explicit approval before installing. If the environment has no approval mechanism, do not install until user approves the plan.

## Phase 4 — Apply only approved changes
After approval:
1. Install only approved dependencies.
2. Preserve package manager and lockfile.
3. Configure aliases only if needed.
4. Configure NEXORA Dark/Light CSS tokens.
5. Add minimal animation/icon setup.
6. Respect `prefers-reduced-motion`.
7. Ensure browser-only APIs do not run during server rendering.
8. Do not add API keys, payment credentials or secrets.
9. Do not create fake AI/billing integrations.
10. Keep changes small and reviewable.

### Required tokens
Dark: background `#0B0D0C`; secondary `#101411`; surface `#141816`; elevated `#252B27`; primary text `#F3F5F2`; secondary text `#A5ADA7`; border `#2B332E`; accent `#C7F36B`; hover `#D5F995`.

Light: background `#F6F7F3`; secondary `#F0F2ED`; surface `#FFFFFF`; elevated `#ECEFE8`; primary text `#171B17`; secondary text `#59635B`; border `#DCE2D8`; accent `#526B2D`; hover `#405522`.

Strict visual constraints: no purple/violet/pink/blue brand accents; no generic neon orb; selective Liquid Glass only; product-first hero; restrained animated monochrome icons.

## Phase 5 — Verify
Run install verification, typecheck, lint, tests and production build where scripts exist. Compare with baseline. Report pre-existing and new failures separately. Do not suppress errors just to get a green build.

## Phase 6 — Final report
Return repository findings, approved packages/versions, rejected packages and reasons, changed files, commands, verification results and unresolved risks. Recommend the next implementation phase.

## Non-negotiable
- Do not blindly run a large `npm install`.
- Do not upgrade the stack just because newer versions exist.
- Do not delete/regenerate lockfiles without documented reason.
- Do not use Motion and GSAP for the same simple animation.
- Do not add multiple icon libraries unnecessarily.
- Do not add MUI plus another full component system without architecture justification.
- Do not modify database/auth/payment/provider configuration in this task.
- Do not start full landing-page implementation yet.
- Never claim a test passed unless it was executed.

Begin with Phase 1. Return the audit report first; make no modifications in the initial audit phase.
