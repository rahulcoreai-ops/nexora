# NEXORA — Role-Based Access Control (RBAC)

## 1. Supported Roles
- `admin`
- `expert`
- `aspirant`
- `student`

## 2. Server-Side Enforcement
- **No Client Role Selector:** The UI contains zero role selection controls.
- **Authoritative Role Assignment:** `resolveServerAssignedRole(email)` in `src/lib/auth/store.ts` assigns `"aspirant"` by default and `"admin"` only when the verified email matches `process.env.NEXORA_ADMIN_EMAILS`. Any client-supplied role parameter is ignored.
- **Protected Route Enforcement:** `/dashboard` (`src/app/dashboard/page.tsx`) validates the `HttpOnly` signed `nexora_session` cookie via `getServerSession()` on every request and redirects unauthenticated users to `/auth/sign-in`.
- **Role Routing:** `resolveDashboardPathForRole(role)` routes authenticated users to their server-verified role view (`/dashboard?view=<role>`).
