# NEXORA Phase 19 — Landing-to-Auth Integration

## 1. Header Authentication CTAs (`src/components/layout/navigation-menu.tsx`)
Connected both desktop and mobile header authentication buttons to dedicated App Router routes using `ButtonLink` (`next/link`):
- **`Sign In`** → `/auth/sign-in` (previously `#get-started`)
- **`Start for Free`** → `/auth/sign-up` (previously `#get-started`)

Preserved all existing Liquid Glass styling, hover transitions, mobile drawer close behavior, and desktop Mega Menu triggers (`Product` and `Academy`).

## 2. Preserved Mega Menu Links
Audited `ProductMegaMenu` and `AcademyMegaMenu`: `Explore workspace`, `Explore the workspace`, `All NEXORA products`, and `Explore Academy` remain connected to `#workspace`, `#get-started`, and `#academy`, while `Prompt Library` navigates to `/prompt-library`.
