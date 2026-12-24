# NEXORA Customer Dashboard — Architecture Report

## 1. Chat-First Workspace Entry (`/dashboard`)

Authenticated customers land directly on `/dashboard` (`src/app/dashboard/page.tsx`), which verifies the signed HttpOnly `nexora_session` cookie on the server (`getServerSession()`) and renders `<DashboardWorkspaceApp />`.

## 2. Route Architecture

- `/dashboard` — Main Chat-First AI Workspace (`src/app/dashboard/page.tsx`)
- `/dashboard/chat/[id]` — Individual conversation thread (`src/app/dashboard/chat/[id]/page.tsx`)
- `/dashboard/[section]` — Customer workspace, learning, account, and support sub-routes (`workspace`, `playground`, `projects`, `library`, `academy`, `coach`, `achievements`, `usage`, `billing`, `profile`, `settings`, `security`, `help`) via `src/app/dashboard/[section]/page.tsx`
- `/api/dashboard/conversations` & `/api/dashboard/conversations/[id]` — Server-verified conversation CRUD
- `/api/dashboard/usage` — Server-verified account credit usage snapshot
