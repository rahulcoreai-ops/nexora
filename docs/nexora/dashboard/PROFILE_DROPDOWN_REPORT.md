# NEXORA Customer Dashboard — Profile Dropdown Report

**Component:** `src/components/dashboard/profile-dropdown.tsx`

## 1. Structure & Grouping

Matches the reference layout:
- **Header:** Circular initial avatar, `session.name`, `session.email`, and `Free Explorer` badge.
- **Workspace:** `AI Workspace`, `Prompt Playground`, `My Projects`, `Prompt Library`.
- **Learning:** `Academy`, `Prompt Coach`, `My Achievements`.
- **Account:** `Usage & Credits`, `Subscription & Billing`, `My Profile`, `Settings`, `Security`.
- **Support:** `Help & Support`, `Sign Out` (`POST /api/auth/sign-out` → `/auth/sign-in`).

## 2. RBAC & Dismissal

- Strictly excludes any Admin Dashboard, User Management, or Subscription Management links.
- Closes on `Escape` (restoring focus to avatar button), outside click, or route navigation.
