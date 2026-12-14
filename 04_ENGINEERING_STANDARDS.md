# 04 — Engineering Standards & Definition of Done

## Before coding
1. Inspect repository, package manager, lockfile and manifest.
2. Identify framework/React/TypeScript versions.
3. Inspect routes, CSS, components, scripts, tests and aliases.
4. Inventory current animation, icon, theme and UI dependencies.
5. Run safe baseline typecheck/lint/test/build commands.
6. Record existing failures before edits.
7. Propose the smallest compatible dependency plan.

## Dependency policy
- Follow the existing lockfile/package manager; do not mix npm/pnpm/yarn/bun.
- Do not blindly install `latest` or upgrade major versions.
- Verify package name, version, peer dependencies, license and compatibility.
- Avoid duplicate animation engines, icon packs, UI systems and styling systems.
- Preserve lockfile reproducibility.
- Report exact packages, versions, purpose and alternatives rejected.

Potential choices to evaluate—not a mandatory install list:
- Next.js App Router + React + TypeScript.
- Tailwind CSS if already chosen or compatible.
- `motion` for Motion for React.
- GSAP + ScrollTrigger only for genuinely complex scroll storytelling.
- `@animateicons/react` only after package/API/license verification.
- `react-useanimations` as an alternative, not automatically alongside another animated icon library.
- Existing UI system should be reused. Do not add MUI and shadcn/Radix together without a clear reason.
- CSS variables for themes unless the current theme setup is sufficient.

## Code quality
- Preserve TypeScript strictness.
- Avoid `any`; validate boundary inputs.
- Keep components focused.
- Separate business logic from presentation.
- Use semantic HTML and accessible controls.
- Avoid unnecessary client components and dead code.
- Follow repository naming conventions.

## Performance
- Keep client JS lean.
- Lazy-load heavy demo/animation modules.
- Optimize images/fonts and prevent layout shift.
- Prefer transform/opacity.
- Avoid continuous expensive blur/canvas on mobile.
- Test production build.

## Accessibility
- Keyboard-accessible navigation, tabs, dialogs and controls.
- Visible focus in both themes.
- Semantic heading hierarchy.
- Sufficient contrast.
- Respect reduced motion.
- Do not communicate status by colour alone.
- Accessible names for icon-only controls.

## Verification
Run available typecheck, lint, tests and production build. Check responsive sizes, both themes, keyboard navigation, focus, reduced motion, browser console and network errors. Report exact commands and results; distinguish pre-existing failures.

## Definition of Done
Feature works, not just looks mocked; responsive; both themes; no new type/lint/build failures; interactive controls work; accessibility basics addressed; no secrets exposed; dependencies documented; limitations listed.
