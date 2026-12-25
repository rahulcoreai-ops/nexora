# NEXORA Phase 2 — Architecture & Navigation Report

## Overview
All customer-facing portal routes under `/dashboard/[section]` are unified inside `CustomerPortalShell` (`src/components/dashboard/portal/customer-portal-shell.tsx`) and dispatched by `DashboardSectionClient` (`src/components/dashboard/dashboard-section-client.tsx`).

## Navigation Structure (`CUSTOMER_PORTAL_NAV`)
- **MAIN:** `Overview` (`/dashboard/overview`), `AI Workspace` (`/dashboard`), `Projects` (`/dashboard/projects`)
- **CREATE & EXPLORE:** `Prompt Playground` (`/dashboard/playground`), `Prompt Library` (`/dashboard/library`)
- **LEARN:** `Academy` (`/dashboard/academy`), `Practice Lab` (`/dashboard/practice`), `Achievements` (`/dashboard/achievements`)
- **ACCOUNT:** `Usage & Credits` (`/dashboard/usage`), `Subscription` (`/dashboard/billing`), `Profile & Settings` (`/dashboard/profile`)

## Preservation
- Chat Workspace (`/dashboard`, `/dashboard/chat/[id]`) remains untouched.
- Frozen landing page (`/`) remains untouched.
- No backend API routes, database schemas, or auth providers were modified.
