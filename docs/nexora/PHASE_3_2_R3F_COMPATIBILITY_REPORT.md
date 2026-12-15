# Phase 3.2 — React Three Fiber Compatibility & Stack Audit Report

**Date:** 2026-12-15  
**Target Stack:** Next.js `16.5.1` (App Router, Turbopack) · React `19.3.1` · React DOM `19.3.1` · TypeScript `6.0.3` (`strict: true`) · `motion` `15.0.2`

---

## 1. Evaluated Package Versions & Peer Dependencies

Verified directly from npm registry (`npm view`) and the official `pmndrs/react-three-fiber` repository:

- **`@react-three/fiber`:** `9.8.2` (v9 is the required major release for React 19; v8 targets React 18).
  - **Peer dependencies:**
    - `react`: `>=19 <19.4` (NEXORA uses `19.3.1` — **Compatible**, though near the `<19.4` ceiling).
    - `react-dom`: `>=19 <19.4` (NEXORA uses `19.3.1` — **Compatible**).
    - `three`: `>=0.156`
- **`three`:** `0.187.0` (**Installed for prototype evaluation**).
- **`@types/three`:** `0.187.0` (**Installed in `devDependencies` for strict TypeScript checking**).
- **Packages added to `package.json`:**
  - `dependencies`: `@react-three/fiber@^9.8.2`, `three@^0.187.0`
  - `devDependencies`: `@types/three@^0.187.0`
  - `npm install` completed with `0` peer dependency conflicts and `0` security vulnerabilities.

---

## 2. Next.js 16 App Router, React 19 & ESLint Compatibility Findings

1. **SSR & Client-Only Hydration Safety:**  
   R3F `<Canvas>` accesses DOM/WebGL APIs on mount. Mounting via `"use client"` + `next/dynamic(..., { ssr: false })` inside the isolated route `src/app/river-prototype/page.tsx` compiled cleanly under `next build` (`Static` route) with zero hydration mismatches.
2. **React 19 Compiler / ESLint Rules (`react-hooks/immutability`, `react-hooks/purity`):**  
   NEXORA's ESLint config (`eslint-config-next@16.5.1`) enforces React 19 purity and immutability rules:
   - Calling `performance.now()` during render (`useRef(createRiverMotionState(performance.now()))`) fails `react-hooks/purity` — initialization must move into `useEffect`.
   - Mutating `ShaderMaterial.uniforms` or `DataTexture.image.data` returned from `useMemo` fails `react-hooks/immutability` — GPU resources must be owned by `useRef` and created/disposed inside `useEffect`.
3. **Runtime Deprecation Warning (`@react-three/fiber@9.8.2` + `three@0.187.0`):**  
   During Headed Chrome execution on `/river-prototype`, Three.js `0.187.0` logged a runtime console warning triggered by R3F's internal clock initialization:  
   `"THREE.Clock: This module has been deprecated. Please use THREE.Timer instead."`  
   No console errors occurred, and WebGL rendering functioned normally, but this indicates minor upstream lag between R3F `9.8.2` and `three@0.187.0`.
4. **TypeScript `6.0.3` (`strict: true`) & Playwright / Motion Coexistence:**  
   - `tsc --noEmit` passed with `0` errors across all R3F JSX intrinsic elements (`<points>`).
   - `motion@15.0.2` (`useScroll`, `useVelocity`, `useSpring`, `useReducedMotion`) integrated imperatively inside R3F `useFrame` via `.get()` without triggering React re-renders or interfering with native scrolling.
5. **Production Landing Page Isolation:**  
   `/` (`src/app/page.tsx`) and all Canvas 2D modules remain untouched and do **not** bundle `three` or `@react-three/fiber` chunks (`index.html` initial chunks remain `909.7 KB` raw / `284.4 KB` gzipped).
