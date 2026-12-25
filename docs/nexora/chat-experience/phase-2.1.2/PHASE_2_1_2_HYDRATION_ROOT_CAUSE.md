# Phase 2.1.2 — Hydration Root Cause & Fix

## Root Cause (`src/lib/demo/demo-user-context.tsx`)
1. `useState` previously read `window.localStorage.getItem(DEMO_LOCAL_STORAGE_KEY)` during the initial client render, diverging from the SSR tree whenever `localStorage` contained a different user (`demo-customer-alex`: `"Design system token audit"`) or modified state.
2. `buildDefaultOverlay(userId)` called `Date.now()` independently on server and client.

## Fix
- Added deterministic `DEMO_SSR_REFERENCE_NOW_MS = Date.parse("2026-12-25T12:00:00.000Z")` for `buildDefaultOverlay(userId)`.
- Initialized `storageState` identically on server and initial client render without reading `window.localStorage` during render.
- Hydrated `window.localStorage` safely after mount inside `useEffect` (`queueMicrotask`) guarded by `hasHydratedRef` so persistence never overwrites saved state before hydration completes.
