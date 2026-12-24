# Phase 13 — Admin Dashboard Handoff

## 1. Current Application Architecture
- **Framework:** Next.js `16.5.1` App Router (`src/app/layout.tsx`, `src/app/page.tsx`).
- **Existing Routes (`src/app/`):**
  - `/` (`src/app/page.tsx`) — Landing page wrapped in `RiverProvider` + `RiverRenderer`.
  - `/prompt-library` (`src/app/prompt-library/page.tsx`)
  - `/river-prototype` (`src/app/river-prototype/page.tsx`)
  - `/river-experiments/phase-3` (`src/app/river-experiments/phase-3/page.tsx`)
  - `/icon.svg`, `/_not-found`
- **Provider Structure (`src/components/providers/nexora-providers.tsx`):**
  - Root `NexoraProviders` wraps `{children}` with `ThemeProvider` (`attribute="data-theme"`, `defaultTheme="system"`, `enableSystem`), `MotionConfig` (`reducedMotion="user"`), `PreloaderOverlayProvider`, and `FloatingChatbot`.
- **Navigation & Config (`src/config/`):**
  - `src/config/site.ts`, `src/config/prompt-library.ts`, `src/config/pricing.ts` (`AdminPlanConfig` with `PlanId = "free-explorer" | "ai-plus"`, `monthlyPriceAmount: number | null`, `yearlyPriceAmount: number | null`, `PlanEntitlementPolicy`).
- **Authentication & Backend Status:**
  - No authentication provider, user database, or server-side admin API routes are currently implemented in `src/app/`; `Pricing` currently reads static/client-configurable `AdminPlanConfig` contracts.

## 2. Recommendations for Admin Dashboard Development
1. **Route Namespace:** Mount under `src/app/admin/` (zero conflict with `/`, `/prompt-library`, `/river-*`). Keep `RiverRenderer` excluded from `/admin` unless explicitly desired so Admin tables/forms do not pay WebGL compositor cost.
2. **Design System Reuse:** Reuse `src/app/globals.css` tokens (Obsidian, Ivory, Chartreuse, Olive), `GlassSurface`, `Button` / `ButtonLink`, and `ThemeProvider` (`data-theme`).
3. **Access Control & Backend:** Introduce real server-side authentication, role-based access control (RBAC), and validated API/database persistence before exposing live `AdminPlanConfig` pricing/entitlement mutations.
4. **Chatbot Scope:** Decide whether `FloatingChatbot` in `NexoraProviders` should be hidden or scoped on `/admin/*` routes.
