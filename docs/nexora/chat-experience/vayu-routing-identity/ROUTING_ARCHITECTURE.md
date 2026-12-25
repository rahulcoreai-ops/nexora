# ROUTING ARCHITECTURE

## 1. Clean Dashboard URLs
- **Updated `resolveDashboardPathForRole()` (`src/lib/auth/types.ts`):**
  - `student` and `aspirant` roles now resolve to `/dashboard` (eliminating `?view=student` and `?view=aspirant`).
  - `admin` (`/dashboard?view=admin`) and `expert` (`/dashboard?view=expert`) remain server-assigned.
  - Client-provided role query parameters are never trusted.

## 2. Conversation Room Routes (`/dashboard/chat/{publicChatId}`)
- Submitting the first prompt on `/dashboard` creates a conversation with a CSPRNG `publicChatId` and navigates via `router.push(\`/dashboard/chat/${created.publicChatId}\`)`.
- Selecting a conversation in `DashboardSidebar` navigates to `/dashboard/chat/${target.publicChatId}`.
- Clicking `New Chat` navigates to `/dashboard` and clears `selectedConversationId` and `draftNewChatTool`.
- `src/app/dashboard/chat/[id]/page.tsx` verifies `getServerSession()`, redirects unauthenticated requests to `/auth/sign-in?callbackUrl=...`, and passes `initialConversationId={id}` to `DashboardWorkspaceApp` so both seeded and `localStorage`-persisted conversations resolve cleanly on reload.
